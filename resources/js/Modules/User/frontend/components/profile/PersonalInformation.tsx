import { Link } from '@inertiajs/react';
import { Pencil } from 'lucide-react';

import type { PersonalInfo } from '../../types/profile/profile';

import { InfoField } from './InfoField';

interface PersonalInformationProps {
    data: PersonalInfo;
}

export function PersonalInformation({ data }: PersonalInformationProps) {
    return (
        <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <div className="mb-6 flex items-center justify-between border-b border-border pb-4">
                <h3 className="text-base leading-none font-semibold text-primary sm:text-lg">
                    Personal Information
                </h3>
                <Link
                    href="/edit-profile"
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-primary-500 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-primary-600"
                >
                    Edit
                    <Pencil className="h-3.5 w-3.5" />
                </Link>
            </div>
            <div className="grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                <InfoField label="Name" value={data.name} />
                <InfoField
                    label="Date of Birth"
                    value={data.dob || 'Not provided'}
                />
                <InfoField label="Email Address" value={data.email} />
                <InfoField label="Phone Number" value={data.phone} />
            </div>
        </div>
    );
}
