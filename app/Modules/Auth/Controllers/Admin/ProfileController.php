<?php

namespace App\Modules\Auth\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Auth\Http\Requests\Admin\ProfileRequest;
use App\Modules\Auth\Http\Requests\Frontend\ProfileDeleteRequest;
use App\Modules\Auth\Http\Resources\RoleResource;
use App\Modules\Auth\Services\AuthService;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function __construct(private readonly AuthService $authService) {}

    /**
     * Show the user's profile settings page.
     */
    public function edit(Request $request): Response
    {
        $this->authorize('profileEdit', User::class);

        return Inertia::render('Auth/Admin/profile/Edit', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => $request->session()->get('status'),
            'profile' => $request->user()->profile?->setVisible([
                'designation',
                'alternative_email',
                'alternative_phone',
                'dob',
                'blood_group',
                'address',
                'post_code',
            ]),
            'roles' => RoleResource::collection($request->user()->load('roles')->roles)->resolve(),
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileRequest $request): RedirectResponse
    {
        $this->authorize('profileEdit', User::class);
        $this->authService->updateProfile($request->user(), $request->toDto());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Profile updated.')]);

        return to_route('profile.edit');
    }

    /**
     * Delete the user's profile.
     */
    public function destroy(ProfileDeleteRequest $request): RedirectResponse
    {
        $this->authorize('forceDelete', User::class);
        $this->authService->deleteAccount($request->user());

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
