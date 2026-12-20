import { Mail, Phone, UserRound } from 'lucide-react';
import type { ChangeEvent } from 'react';

import type { EditProfileFormData } from '../../types/edit-profile/edit-profile';

import { DateField } from './DateField';
import { FormField } from './FormField';

interface PersonalInformationFormProps {
    data: Pick<EditProfileFormData, 'name' | 'dob' | 'email' | 'phone'>;
    onChange: (event: ChangeEvent<HTMLInputElement>) => void;
    onDobChange: (value: string) => void;
}

export function PersonalInformationForm({
    data,
    onChange,
    onDobChange,
}: PersonalInformationFormProps) {
    return (
        <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <div className="mb-6 flex items-center gap-3 border-b border-border pb-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <UserRound className="h-5 w-5" />
                </div>
                <div>
                    <h3 className="text-base leading-none font-semibold text-primary sm:text-lg">
                        Personal Information
                    </h3>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                        Update your personal details here.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
                <FormField
                    label="Name"
                    id="name"
                    name="name"
                    value={data.name}
                    onChange={onChange}
                    placeholder="Enter your name"
                />
                <DateField
                    label="Date of Birth"
                    id="dob"
                    value={data.dob}
                    onChange={onDobChange}
                />
                <FormField
                    label="Phone Number"
                    id="phone"
                    name="phone"
                    value={data.phone}
                    icon={<Phone className="h-4 w-4" />}
                    disabled
                    readOnly
                    title="Contact support to change your phone number"
                />
                <FormField
                    label="Email Address"
                    id="email"
                    name="email"
                    type="email"
                    value={data.email}
                    icon={<Mail className="h-4 w-4" />}
                    disabled
                    readOnly
                    title="Contact support to change your email address"
                />
            </div>
        </div>
    );
}
