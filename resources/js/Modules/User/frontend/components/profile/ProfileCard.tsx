import { Link } from '@inertiajs/react';
import { Camera } from 'lucide-react';

import type { AccountProfile } from '../../types/profile/profile';

import { ImageWithFallback } from '../ImageWithFallback';

interface ProfileCardProps {
    profile: AccountProfile;
}

export function ProfileCard({ profile }: ProfileCardProps) {
    return (
        <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <div className="flex items-center gap-5">
                <div className="relative h-20 w-20 shrink-0 sm:h-24 sm:w-24">
                    <div className="h-full w-full overflow-hidden rounded-full border-2 border-primary/20 bg-muted">
                        <ImageWithFallback
                            src={profile.avatar ?? undefined}
                            alt={profile.name}
                            className="h-full w-full object-cover"
                        />
                    </div>
                    <Link
                        href="/edit-profile"
                        className="absolute right-0 bottom-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
                    >
                        <Camera className="h-3 w-3" />
                    </Link>
                </div>
                <div className="min-w-0">
                    <h3 className="text-lg leading-none font-semibold text-primary sm:text-xl">
                        {profile.name}
                    </h3>
                    {profile.location && (
                        <p className="mt-2.5 text-sm text-muted-foreground">
                            {profile.location}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
