<?php

namespace App\Modules\Auth\Services;

use App\Models\User;
use App\Modules\Auth\DTOs\LoginDTO;
use App\Modules\Auth\DTOs\ProfileDTO;
use App\Modules\Auth\DTOs\RegisterDTO;
use App\Modules\Auth\Repositories\UserRepository;
use App\Modules\User\DTOs\UserProfileDTO;
use App\Modules\User\Enums\UserStatus;
use App\Modules\User\Services\UserProfileService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

/**
 * Auth Service.
 *
 * Business logic for login, registration, and profile/password management.
 * Fortify's controllers own the HTTP layer (routing, rate limiting,
 * two-factor challenge, session handling); the Frontend controllers Fortify
 * delegates to call into this service, which in turn uses UserRepository
 * for persistence.
 */
class AuthService
{
    public function __construct(
        private readonly UserRepository $userRepository,
        private readonly UserProfileService $userProfileService,
    ) {}

    /**
     * Verify credentials and return the matching user, or null on failure.
     */
    public function attemptLogin(LoginDTO $dto): ?User
    {
        $user = $this->userRepository->findByEmail($dto->email);

        if (! $user || ! Hash::check($dto->password, $user->password)) {
            return null;
        }

        return $user;
    }

    /**
     * Create a new customer account along with its user profile, mirroring
     * the admin "create user" flow in UserProfileService. Every
     * self-registered account starts out pending and gets no admin role:
     * the storefront routes it uses need none.
     */
    public function register(RegisterDTO $dto): User
    {
        $profile = $this->userProfileService->create(UserProfileDTO::fromArray([
            'user_type' => $dto->type,
            'name' => $dto->name,
            'email' => $dto->email,
            'phone' => $dto->phone,
            'password' => $dto->password,
            'company_id' => $dto->company_id,
            'vendor_id' => $dto->vendor_id,
            'status' => UserStatus::Pending->value,
            'email_verified' => false,
        ]));

        return $profile->user;
    }

    /**
     * Update a user's name and profile details.
     */
    public function updateProfile(User $user, ProfileDTO $dto): User
    {
        $this->userRepository->forceUpdate($user->id, ['name' => $dto->name]);

        $user->profile()->updateOrCreate([], [
            'designation' => $dto->designation,
            'alternative_email' => $dto->alternative_email,
            'alternative_phone' => $dto->alternative_phone,
            'dob' => $dto->dob,
            'blood_group' => $dto->blood_group,
            'address' => $dto->address,
            'post_code' => $dto->post_code,
        ]);

        return $user->refresh();
    }

    /**
     * Set a new password for the given user.
     */
    public function updatePassword(User $user, string $password): void
    {
        $this->userRepository->update($user->id, ['password' => $password]);
    }

    /**
     * Log out and permanently delete the given user's account.
     */
    public function deleteAccount(User $user): void
    {
        Auth::logout();

        $this->userRepository->delete($user->id);
    }
}
