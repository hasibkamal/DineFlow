<?php

namespace App\Modules\User\Services;

use App\Models\User;
use App\Modules\User\DTOs\UserProfileDTO;
use App\Modules\User\Enums\UserStatus;
use App\Modules\User\Models\UserProfile;
use App\Modules\User\Repositories\UserProfileRepository;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UserProfileService
{
    public function __construct(
        private UserProfileRepository $repository,
    ) {}

    public function create(UserProfileDTO $dto, ?UploadedFile $photoFile = null): UserProfile
    {
        return DB::transaction(function () use ($dto, $photoFile) {
            // 1. Create the User
            $user = User::create([
                'type' => $dto->user_type,
                'name' => $dto->name,
                'email' => $dto->email,
                'phone' => $dto->phone,
                'password' => Hash::make($dto->password),
            ]);

            if ($dto->email_verified) {
                $user->markEmailAsVerified();
            }

            // 2. Create the UserProfile
            $data = $dto->toProfileArray();

            if ($photoFile) {
                $data['photo'] = uploadFile($photoFile, 'user_profiles', $dto->name);
            }

            return $this->repository->create([
                ...$data,
                'user_id' => $user->id,
                'status' => $dto->status ?? UserStatus::Active,
            ]);
        });
    }

    public function update(UserProfile $userProfile, UserProfileDTO $dto, ?UploadedFile $photoFile = null): UserProfile
    {
        return DB::transaction(function () use ($userProfile, $dto, $photoFile) {
            // 1. Update the User
            $userData = [
                'type' => $dto->user_type,
                'name' => $dto->name,
                'email' => $dto->email,
                'phone' => $dto->phone,
            ];

            if (filled($dto->password)) {
                $userData['password'] = Hash::make($dto->password);
            }

            $userProfile->user->update($userData);

            // 2. Update the UserProfile
            $data = $dto->toProfileArray();

            if ($photoFile) {
                $data['photo'] = replaceFile($photoFile, $userProfile->photo, 'user_profiles', $dto->name);
            } else {
                unset($data['photo']);
            }

            return $this->repository->update($userProfile, $data);
        });
    }

    public function delete(UserProfile $userProfile): bool
    {
        return $this->repository->delete($userProfile);
    }

    /**
     * Admin "delete user" entry point. The users index is sourced from the
     * `users` table, so the User itself must go (not just its UserProfile)
     * or the row lingers in the listing — and some users have no profile
     * at all, so deletion can't be keyed on the profile alone.
     */
    public function deleteUser(User $user): bool
    {
        return DB::transaction(function () use ($user) {
            if ($profile = $user->profile) {
                $this->delete($profile);
            }

            return (bool) $user->delete();
        });
    }

    public function activate(User $user): bool
    {
        return (bool) $user->profile?->update(['status' => UserStatus::Active]);
    }

    public function deactivate(User $user, string $remarks): bool
    {
        return (bool) $user->profile?->update(['status' => UserStatus::Inactive, 'remarks' => $remarks]);
    }

    public function suspend(User $user, string $remarks): bool
    {
        return (bool) $user->profile?->update(['status' => UserStatus::Suspended, 'remarks' => $remarks]);
    }

    public function forceDelete(UserProfile $userProfile): bool
    {
        return $this->repository->forceDelete($userProfile);
    }

    public function restore(UserProfile $userProfile): bool
    {
        return $this->repository->restore($userProfile);
    }
}
