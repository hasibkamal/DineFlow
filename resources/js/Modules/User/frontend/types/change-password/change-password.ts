/**
 * Dashboard module types and interfaces for the customer "Change Password" page.
 */

export interface ChangePasswordFormData {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}

export type ChangePasswordFormErrors = Partial<
    Record<keyof ChangePasswordFormData, string>
>;

export type PasswordStrengthLevel = 'weak' | 'fair' | 'good' | 'strong';

export interface PasswordRequirement {
    id: string;
    label: string;
    isMet: boolean;
}
