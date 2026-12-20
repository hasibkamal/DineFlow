import { Form, Head, Link, usePage } from '@inertiajs/react';

import ProfileController from '@/actions/App/Modules/Auth/Controllers/Admin/ProfileController';
import {
    FormField,
    FormInput,
    FormSection,
    FormSelect,
    FormTextarea,
    SubmitButton,
    formInputClass,
    formLabelClass,
} from '@/Core/Admin/components/Form';
import { edit } from '@/routes/profile';
import { send } from '@/routes/verification';

import type { Role } from '../../types/roles/role';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

type ProfileDetails = {
    designation: string | null;
    alternative_email: string | null;
    alternative_phone: string | null;
    dob: string | null;
    blood_group: string | null;
    address: string | null;
    post_code: string | null;
};

const card = 'rounded-[14px] border border-[#DADFE5] bg-white p-5 sm:p-6';

export default function AdminProfileEdit({
    mustVerifyEmail,
    status,
    profile,
    roles,
}: {
    mustVerifyEmail: boolean;
    status?: string;
    profile: ProfileDetails | null;
    roles: Role[];
}) {
    const { auth } = usePage().props;
    const unverified = mustVerifyEmail && auth.user.email_verified_at === null;

    return (
        <>
            <Head title="Profile" />

            <div className="grid max-w-[760px] gap-4 px-(--margin-x) pb-8">
                <Form
                    {...ProfileController.update.form()}
                    options={{ preserveScroll: true }}
                    className={card}
                >
                    {({ processing, errors }) => (
                        <>
                            <FormSection
                                title="Your details"
                                description="Your name and contact details"
                            >
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <FormField
                                        id="name"
                                        label="Name"
                                        error={errors.name}
                                    >
                                        <FormInput
                                            id="name"
                                            name="name"
                                            defaultValue={auth.user.name}
                                            required
                                            autoComplete="name"
                                            invalid={Boolean(errors.name)}
                                        />
                                    </FormField>

                                    <div>
                                        <span className={formLabelClass}>
                                            Email
                                        </span>
                                        <p
                                            className={`${formInputClass} flex items-center truncate bg-[#F4F6F8] text-[#58636F]`}
                                        >
                                            {auth.user.email}
                                        </p>
                                        {unverified && (
                                            <p className="mt-1 text-sm text-[#58636F]">
                                                Your email address is
                                                unverified.{' '}
                                                <Link
                                                    href={send()}
                                                    as="button"
                                                    className="font-bold text-[#1F5FBF] hover:underline"
                                                >
                                                    Resend the verification
                                                    email
                                                </Link>
                                                {status ===
                                                    'verification-link-sent' && (
                                                    <span className="mt-1 block font-semibold text-[#1E8A4C]">
                                                        A new verification link
                                                        has been sent.
                                                    </span>
                                                )}
                                            </p>
                                        )}
                                    </div>

                                    <FormField
                                        id="designation"
                                        label="Designation"
                                        error={errors.designation}
                                    >
                                        <FormInput
                                            id="designation"
                                            name="designation"
                                            defaultValue={
                                                profile?.designation ?? ''
                                            }
                                            invalid={Boolean(
                                                errors.designation,
                                            )}
                                        />
                                    </FormField>

                                    <FormField
                                        id="alternative_email"
                                        label="Alternative email"
                                        error={errors.alternative_email}
                                    >
                                        <FormInput
                                            id="alternative_email"
                                            name="alternative_email"
                                            type="email"
                                            defaultValue={
                                                profile?.alternative_email ?? ''
                                            }
                                            invalid={Boolean(
                                                errors.alternative_email,
                                            )}
                                        />
                                    </FormField>

                                    <FormField
                                        id="alternative_phone"
                                        label="Alternative phone"
                                        error={errors.alternative_phone}
                                    >
                                        <FormInput
                                            id="alternative_phone"
                                            name="alternative_phone"
                                            type="tel"
                                            defaultValue={
                                                profile?.alternative_phone ?? ''
                                            }
                                            invalid={Boolean(
                                                errors.alternative_phone,
                                            )}
                                        />
                                    </FormField>

                                    <FormField
                                        id="dob"
                                        label="Date of birth"
                                        error={errors.dob}
                                    >
                                        <FormInput
                                            id="dob"
                                            name="dob"
                                            type="date"
                                            defaultValue={profile?.dob ?? ''}
                                            invalid={Boolean(errors.dob)}
                                        />
                                    </FormField>

                                    <FormField
                                        id="blood_group"
                                        label="Blood group"
                                        error={errors.blood_group}
                                    >
                                        <FormSelect
                                            id="blood_group"
                                            name="blood_group"
                                            defaultValue={
                                                profile?.blood_group ?? ''
                                            }
                                            invalid={Boolean(
                                                errors.blood_group,
                                            )}
                                        >
                                            <option value="">Not set</option>
                                            {BLOOD_GROUPS.map((group) => (
                                                <option
                                                    key={group}
                                                    value={group}
                                                >
                                                    {group}
                                                </option>
                                            ))}
                                        </FormSelect>
                                    </FormField>

                                    <FormField
                                        id="post_code"
                                        label="Post code"
                                        error={errors.post_code}
                                    >
                                        <FormInput
                                            id="post_code"
                                            name="post_code"
                                            defaultValue={
                                                profile?.post_code ?? ''
                                            }
                                            invalid={Boolean(errors.post_code)}
                                        />
                                    </FormField>
                                </div>

                                <FormField
                                    id="address"
                                    label="Address"
                                    error={errors.address}
                                >
                                    <FormTextarea
                                        id="address"
                                        name="address"
                                        defaultValue={profile?.address ?? ''}
                                        invalid={Boolean(errors.address)}
                                    />
                                </FormField>
                            </FormSection>

                            <SubmitButton processing={processing}>
                                <span data-test="update-profile-button">
                                    Save profile
                                </span>
                            </SubmitButton>
                        </>
                    )}
                </Form>

                <section className={card}>
                    <h3 className="text-[17px] font-extrabold text-[#1B222B]">
                        Roles
                    </h3>
                    <p className="mt-0.5 text-[15px] text-[#58636F]">
                        Roles assigned to your account
                    </p>
                    {roles.length > 0 ? (
                        <ul className="mt-3 flex flex-wrap gap-2">
                            {roles.map((role) => (
                                <li
                                    key={role.id}
                                    className="rounded-[7px] bg-[#E8F0FB] px-2.5 py-1 text-sm font-bold text-[#184C99]"
                                >
                                    {role.name}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="mt-3 text-[15px] text-[#58636F]">
                            No roles assigned.
                        </p>
                    )}
                </section>
            </div>
        </>
    );
}

AdminProfileEdit.layout = {
    breadcrumbs: [
        {
            title: 'Profile settings',
            href: edit(),
        },
    ],
};
