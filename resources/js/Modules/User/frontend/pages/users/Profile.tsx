import { Head, usePage } from '@inertiajs/react';
import { UserRound } from 'lucide-react';

import { Sidebar } from '@/Core/Frontend/components/Sidebar';
import { Address } from '../../components/profile/Address';
import { PersonalInformation } from '../../components/profile/PersonalInformation';
import { ProfileCard } from '../../components/profile/ProfileCard';

import type { ProfileData } from '../../types/profile/profile';

export default function Profile() {
    const { auth } = usePage().props;
    const user = auth.user;
    const profile = user.profile;

    const location =
        [profile?.city, profile?.country].filter(Boolean).join(', ') || null;

    const accountData: ProfileData = {
        profile: {
            name: user.name,
            location,
            avatar: profile?.photo ? `/storage/${profile.photo}` : null,
        },
        personal: {
            name: user.name,
            dob: profile?.dob ?? null,
            email: user.email,
            phone: user.phone ?? '',
        },
        address: {
            address: profile?.address ?? null,
        },
    };

    return (
        <>
            <Head title="My Profile" />
            <div className="min-h-screen bg-white">
                <div className="mx-auto max-w-screen-2xl px-3 py-6 sm:px-10 lg:py-10">
                    <div className="flex w-full flex-col gap-6 lg:flex-row lg:gap-0">
                        <div className="w-full shrink-0 lg:mr-10 lg:w-80">
                            <Sidebar />
                        </div>
                        <div className="w-full overflow-hidden">
                            <div className="space-y-6">
                                {/* Header */}
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                        <UserRound className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg leading-none font-semibold text-foreground sm:text-xl">
                                            My Profile
                                        </h2>
                                        <p className="mt-1.5 text-sm text-muted-foreground">
                                            Manage your personal information and
                                            address.
                                        </p>
                                    </div>
                                </div>

                                <ProfileCard profile={accountData.profile} />
                                <PersonalInformation
                                    data={accountData.personal}
                                />
                                <Address data={accountData.address} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
