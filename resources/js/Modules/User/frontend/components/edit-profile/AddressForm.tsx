import { MapPin } from 'lucide-react';
import type { ChangeEvent } from 'react';

import type { EditProfileFormData } from '../../types/edit-profile/edit-profile';

import { FormField } from './FormField';

interface AddressFormProps {
    data: Pick<EditProfileFormData, 'address'>;
    onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

export function AddressForm({ data, onChange }: AddressFormProps) {
    return (
        <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <div className="mb-6 flex items-center gap-3 border-b border-border pb-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <MapPin className="h-5 w-5" />
                </div>
                <div>
                    <h3 className="text-base leading-none font-semibold text-primary sm:text-lg">
                        Address
                    </h3>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                        Your address on file.
                    </p>
                </div>
            </div>

            <FormField
                label="Address"
                id="address"
                name="address"
                value={data.address}
                onChange={onChange}
                icon={<MapPin className="h-4 w-4" />}
                placeholder="Enter your address"
            />
        </div>
    );
}
