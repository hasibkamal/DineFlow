import { Link } from '@inertiajs/react';
import { Pencil } from 'lucide-react';

import type { AddressInfo } from '../../types/profile/profile';

interface AddressProps {
    data: AddressInfo;
}

export function Address({ data }: AddressProps) {
    return (
        <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <div className="mb-6 flex items-center justify-between border-b border-border pb-4">
                <h3 className="text-base leading-none font-semibold text-primary sm:text-lg">
                    Address
                </h3>
                <Link
                    href="/edit-profile"
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-primary-500 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-primary-600"
                >
                    Edit
                    <Pencil className="h-3.5 w-3.5" />
                </Link>
            </div>
            <div>
                <p className="text-sm font-medium text-foreground">
                    {data.address || 'Not provided'}
                </p>
            </div>
        </div>
    );
}
