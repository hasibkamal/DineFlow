export type NotificationTypeValue = 'email' | 'sms' | 'whatsapp';

export interface NotificationChannel {
    value: NotificationTypeValue;
    label: string;
    configured: boolean;
}

export interface NotificationEvent {
    event: string;
    label: string;
    channels: NotificationTypeValue[];
}

export interface TestNotificationFormData {
    type: NotificationTypeValue;
    recipient: string;
    subject: string;
    message: string;
}
