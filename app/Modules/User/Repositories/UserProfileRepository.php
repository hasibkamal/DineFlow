<?php

namespace App\Modules\User\Repositories;

use App\Models\User;
use App\Modules\User\Models\UserProfile;
use Illuminate\Pagination\LengthAwarePaginator;

class UserProfileRepository
{
    // Columns that exist directly on users and are safe to sort by
    private const SORTABLE_COLUMNS = [
        'id', 'name', 'email', 'phone',
        'created_at', 'updated_at',
    ];

    public function paginate(array $filters = []): LengthAwarePaginator
    {
        $sortBy = in_array($filters['sort_by'] ?? 'id', self::SORTABLE_COLUMNS, true)
            ? $filters['sort_by']
            : 'id';

        $sortDirection = ($filters['sort_direction'] ?? 'desc') === 'asc' ? 'asc' : 'desc';

        return User::query()
            ->with(['profile', 'roles'])
            ->when(
                $filters['search'] ?? null,
                fn ($q, $search) => $q->where(function ($q) use ($search) {
                    // Search users table fields directly
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                      // Search profile fields via relation
                        ->orWhereHas('profile', fn ($p) => $p
                            ->where('alternative_email', 'like', "%{$search}%")
                            ->orWhere('alternative_phone', 'like', "%{$search}%"),
                        );
                }),
            )
            ->orderBy($sortBy, $sortDirection)
            ->paginate($filters['per_page'] ?? 20)
            ->withQueryString()
            ->through(fn (User $user) => $this->withProfile($user));
    }

    /**
     * Some users (e.g. seeded/legacy accounts) have no user_profiles row,
     * which made UserResource resolve a null profile id and broke the
     * View/Edit links ("/admin/users/null/edit"). Backfill an empty profile
     * the first time such a user is listed so every row stays editable.
     */
    private function withProfile(User $user): User
    {
        if (! $user->profile) {
            $user->setRelation('profile', UserProfile::create(['user_id' => $user->id]));
        }

        return $user;
    }

    public function findById(int $id): ?UserProfile
    {
        return UserProfile::with('user')->find($id);
    }

    public function create(array $data): UserProfile
    {
        return UserProfile::create($data);
    }

    public function update(UserProfile $userProfile, array $data): UserProfile
    {
        $data['user_id'] = $userProfile->user_id;
        $userProfile->update($data);

        return $userProfile->refresh();
    }

    public function delete(UserProfile $userProfile): bool
    {
        return (bool) $userProfile->delete();
    }

    public function forceDelete(UserProfile $userProfile): bool
    {
        return (bool) $userProfile->forceDelete();
    }

    public function restore(UserProfile $userProfile): bool
    {
        return (bool) $userProfile->restore();
    }

    public function bulkDelete(array $ids): void
    {
        UserProfile::whereIn('id', $ids)->update(['is_archive' => 1]);
        UserProfile::whereIn('id', $ids)->delete();
    }
}
