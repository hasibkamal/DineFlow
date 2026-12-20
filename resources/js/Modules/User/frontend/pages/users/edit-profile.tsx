import { Head, useForm, usePage } from '@inertiajs/react';
import { Save, UserRoundPen, X } from 'lucide-react';
import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { toast } from 'sonner';

import { Sidebar } from '@/Core/Frontend/components/Sidebar';
import { Button } from '@/Core/Shared/components/button';

import { AddressForm } from '../../components/edit-profile/AddressForm';
import { PersonalInformationForm } from '../../components/edit-profile/PersonalInformationForm';
import { ProfileHeader } from '../../components/edit-profile/ProfileHeader';

export default function EditProfile() {
    const { auth } = usePage().props;
    const user = auth.user;
    const profile = {
        name: user.name,
        email: user.email,
        phone: user.phone ?? '',
        dob: user.profile?.dob ?? null,
        avatar: user.profile?.photo ? `/storage/${user.profile.photo}` : null,
        address: user.profile?.address ?? null,
    };

    const [avatarPreview, setAvatarPreview] = useState(profile.avatar ?? '');

    const { data, setData, put, processing, reset } = useForm({
        name: profile.name,
        dob: profile.dob ?? '',
        address: profile.address ?? '',
        photo: null as File | null,
    });

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target;
        setData(name as 'name' | 'address', value);
    };

    const handleDobChange = (dob: string) => {
        setData('dob', dob);
    };

    const handleFileSelect = (file: File) => {
        setData('photo', file);

        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                setAvatarPreview(reader.result);
            }
        };
        reader.readAsDataURL(file);
    };

    const handleReset = () => {
        reset();
        setAvatarPreview(profile.avatar ?? '');
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        put('/edit-profile', {
            forceFormData: true,
            onSuccess: () => toast.success('Profile updated successfully.'),
            onError: () => toast.error('Failed to update profile.'),
        });
    };

    return (
        <>
            <Head title="Edit Profile" />
            <div className="min-h-screen bg-white">
                <div className="mx-auto max-w-screen-2xl px-3 py-6 sm:px-10 lg:py-10">
                    <div className="flex w-full flex-col gap-6 lg:flex-row lg:gap-0">
                        <div className="w-full shrink-0 lg:mr-10 lg:w-80">
                            <Sidebar />
                        </div>
                        <div className="w-full overflow-hidden">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Header */}
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                            <UserRoundPen className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <h2 className="text-lg leading-none font-semibold text-foreground sm:text-xl">
                                                Edit Profile
                                            </h2>
                                            <p className="mt-1.5 text-sm text-muted-foreground">
                                                Edit your personal information
                                                and address.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={handleReset}
                                            className="group cursor-pointer border-border/60 bg-card text-muted-foreground shadow-sm transition-colors hover:border-destructive/30 hover:bg-card hover:text-destructive"
                                        >
                                            <X className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90" />
                                            Cancel
                                        </Button>
                                        <Button
                                            type="submit"
                                            className="cursor-pointer"
                                            disabled={processing}
                                        >
                                            <Save className="h-4 w-4" />
                                            {processing
                                                ? 'Saving...'
                                                : 'Save Changes'}
                                        </Button>
                                    </div>
                                </div>

                                <ProfileHeader
                                    name={data.name}
                                    email={profile.email}
                                    avatar={avatarPreview}
                                    onFileSelect={handleFileSelect}
                                />
                                <PersonalInformationForm
                                    data={{
                                        name: data.name,
                                        dob: data.dob,
                                        email: profile.email,
                                        phone: profile.phone,
                                    }}
                                    onChange={handleChange}
                                    onDobChange={handleDobChange}
                                />
                                <AddressForm
                                    data={{
                                        address: data.address,
                                    }}
                                    onChange={handleChange}
                                />
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
