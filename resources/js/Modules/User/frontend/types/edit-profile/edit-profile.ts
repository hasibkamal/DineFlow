/**
 * User module types and interfaces for the customer "Edit Profile" page.
 */

export interface EditProfileFormData {
    avatar: string | null;
    photo: File | null;
    name: string;
    dob: string;
    email: string;
    phone: string;
    address: string;
}
