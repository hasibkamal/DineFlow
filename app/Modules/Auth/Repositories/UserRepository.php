<?php

namespace App\Modules\Auth\Repositories;

use App\Models\User;
use App\Modules\User\Enums\UserType;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

/**
 * User Repository.
 *
 * Handles all database queries related to users.
 * Encapsulates Eloquent queries away from services and controllers.
 */
class UserRepository
{
    /**
     * Create a new repository instance.
     */
    public function __construct(private User $user) {}

    /**
     * Find user by email.
     */
    public function findByEmail(string $email): ?User
    {
        return $this->user->where('email', $email)->first();
    }

    /**
     * Find user by ID.
     */
    public function findById(int $id): ?User
    {
        return $this->user->find($id);
    }

    /**
     * Create a new user.
     *
     * @param  array<string, mixed>  $data
     */
    public function create(array $data): User
    {
        return $this->user->create($data);
    }

    /**
     * Update an existing user.
     *
     * @param  array<string, mixed>  $data
     */
    public function update(int $id, array $data): bool
    {
        return $this->user->find($id)?->update($data) ?? false;
    }

    /**
     * Update an existing user, bypassing mass-assignment protection.
     *
     * Unlike update(), this honors guarded attributes (e.g. email_verified_at)
     * for trusted internal writes such as resetting email verification.
     *
     * @param  array<string, mixed>  $data
     */
    public function forceUpdate(int $id, array $data): bool
    {
        $user = $this->user->find($id);

        return $user?->forceFill($data)->save() ?? false;
    }

    /**
     * Delete a user.
     */
    public function delete(int $id): bool
    {
        return (bool) $this->user->destroy($id);
    }

    /**
     * Get all users.
     */
    public function all(): Collection
    {
        return $this->user->all();
    }

    /**
     * Get paginated users.
     */
    public function paginate(int $perPage = 15)
    {
        return $this->user->paginate($perPage);
    }

    /**
     * Get users by role.
     */
    public function findByRole(string $role): Collection
    {
        return $this->user->role($role)->get();
    }

    /**
     * Get paginated users with their roles eager-loaded, optionally filtered
     * by search and/or scoped to a user type and owning company/vendor
     * (used to restrict the user-roles listing to an actor's assignment
     * scope, e.g. a Company Admin only seeing their own company's users).
     */
    public function paginateWithRoles(
        int $perPage = 15,
        string $sortBy = 'id',
        string $sortDirection = 'desc',
        ?string $search = null,
        ?UserType $userType = null,
        ?int $companyId = null,
        ?int $vendorId = null,
    ): LengthAwarePaginator {
        $query = $this->user->query()->with('roles');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($userType !== null) {
            $query->where('type', $userType);
        }

        if ($companyId !== null) {
            $query->whereHas('profile', fn ($q) => $q->where('company_id', $companyId));
        }

        if ($vendorId !== null) {
            $query->whereHas('profile', fn ($q) => $q->where('vendor_id', $vendorId));
        }

        return $query->orderBy($sortBy, $sortDirection)->paginate($perPage);
    }

    /**
     * Check if user exists by email.
     */
    public function emailExists(string $email): bool
    {
        return $this->user->where('email', $email)->exists();
    }

    /**
     * Check if user is active.
     */
    public function isActive(int $id): bool
    {
        $user = $this->findById($id);

        return $user !== null && $user->is_active !== false;
    }
}
