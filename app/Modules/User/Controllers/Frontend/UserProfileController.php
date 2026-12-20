<?php

namespace App\Modules\User\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Modules\Auth\Http\Requests\Frontend\PasswordUpdateRequest;
use App\Modules\Auth\Services\AuthService;
use App\Modules\User\Http\Requests\Frontend\UpdateUserProfileRequest;
use App\Modules\User\Models\UserProfile;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class UserProfileController extends Controller
{
    public function __construct(private readonly AuthService $authService) {}

    /**
     * Display the account activation pending notice.
     */
    public function pending(): Response
    {
        return Inertia::render('User/Frontend/users/Pending');
    }

    /**
     * Display the inactive account notice.
     */
    public function inactive(): Response
    {
        return Inertia::render('User/Frontend/users/Inactive');
    }

    /**
     * Display the account suspended notice.
     */
    public function suspended(): Response
    {
        return Inertia::render('User/Frontend/users/Suspended');
    }

    /**
     * Display the profile not found notice.
     */
    public function notFound(): Response
    {
        return Inertia::render('User/Frontend/users/NotFound');
    }

    /**
     * Display the authenticated user's own profile.
     * User data comes from the globally shared `auth.user` prop
     * (see HandleInertiaRequests) rather than a page-specific payload.
     */
    public function profile(): Response
    {
        return Inertia::render('User/Frontend/users/Profile');
    }

    /**
     * Display the form for editing the authenticated user's own profile.
     * User data comes from the globally shared `auth.user` prop
     * (see HandleInertiaRequests) rather than a page-specific payload.
     */
    public function edit(): Response
    {
        return Inertia::render('User/Frontend/users/edit-profile');
    }

    /**
     * Update the authenticated user's own profile.
     * Email and phone are never accepted here — they are not editable.
     */
    public function update(UpdateUserProfileRequest $request): RedirectResponse
    {
        $user = $request->user();
        $user->update(['name' => $request->validated('name')]);

        $profile = $user->profile ?? UserProfile::create(['user_id' => $user->id]);

        $profile->update([
            'dob' => $request->validated('dob'),
            'address' => $request->validated('address'),
            'photo' => replaceFile($request->file('photo'), $profile->photo, 'user_profiles', $user->name),
        ]);

        return redirect()->route('profile')
            ->with('success', 'Profile updated successfully.');
    }

    /**
     * Display the form for changing the authenticated user's own password.
     */
    public function changePassword(): Response
    {
        return Inertia::render('User/Frontend/users/change-password');
    }

    /**
     * Update the authenticated user's own password.
     */
    public function updatePassword(PasswordUpdateRequest $request): RedirectResponse
    {
        $this->authService->updatePassword($request->user(), $request->validated('password'));

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Password updated.')]);

        return back();
    }
}
