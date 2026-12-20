import { useForm } from '@inertiajs/react';
import type React from 'react';

import { sendTest } from '@/actions/App/Modules/Notification/Controllers/Admin/NotificationController';
import {
    FormCard,
    FormField,
    FormInput,
    FormSection,
    FormSelect,
    FormTextarea,
    SubmitButton,
} from '@/Core/Admin/components/Form';

import type {
    NotificationChannel,
    TestNotificationFormData,
} from '../../types/notifications/notifications';

interface TestNotificationFormProps {
    channels: NotificationChannel[];
}

export function TestNotificationForm({ channels }: TestNotificationFormProps) {
    const { data, setData, submit, processing, errors, reset } =
        useForm<TestNotificationFormData>({
            type: channels[0]?.value ?? 'email',
            recipient: '',
            subject: 'Test notification',
            message: '',
        });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        submit(sendTest(), {
            preserveScroll: true,
            onSuccess: () => reset('recipient', 'message'),
        });
    };

    return (
        <FormCard onSubmit={handleSubmit}>
            <FormSection
                title="Send a test notification"
                description="Check a channel's settings by sending a one-off message."
            >
                <FormField id="test-type" label="Channel" error={errors.type}>
                    <FormSelect
                        id="test-type"
                        value={data.type}
                        invalid={Boolean(errors.type)}
                        onChange={(e) =>
                            setData(
                                'type',
                                e.target
                                    .value as TestNotificationFormData['type'],
                            )
                        }
                    >
                        {channels.map((channel) => (
                            <option key={channel.value} value={channel.value}>
                                {channel.configured
                                    ? channel.label
                                    : `${channel.label} (not configured)`}
                            </option>
                        ))}
                    </FormSelect>
                </FormField>

                <FormField
                    id="test-recipient"
                    label="Recipient"
                    error={errors.recipient}
                >
                    <FormInput
                        id="test-recipient"
                        placeholder={
                            data.type === 'email'
                                ? 'name@example.com'
                                : '+8801XXXXXXXXX'
                        }
                        value={data.recipient}
                        invalid={Boolean(errors.recipient)}
                        onChange={(e) => setData('recipient', e.target.value)}
                    />
                </FormField>

                <FormField
                    id="test-subject"
                    label="Subject"
                    error={errors.subject}
                >
                    <FormInput
                        id="test-subject"
                        value={data.subject}
                        invalid={Boolean(errors.subject)}
                        onChange={(e) => setData('subject', e.target.value)}
                    />
                </FormField>

                <FormField
                    id="test-message"
                    label="Message"
                    error={errors.message}
                >
                    <FormTextarea
                        id="test-message"
                        rows={4}
                        value={data.message}
                        invalid={Boolean(errors.message)}
                        onChange={(e) => setData('message', e.target.value)}
                    />
                </FormField>
            </FormSection>

            <SubmitButton processing={processing}>
                {processing ? 'Sending…' : 'Send test'}
            </SubmitButton>
        </FormCard>
    );
}
