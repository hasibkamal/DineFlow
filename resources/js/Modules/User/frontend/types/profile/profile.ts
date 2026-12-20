/**
 * User module types and interfaces for the customer "Profile" page.
 */

export interface AccountProfile {
    name: string;
    location: string | null;
    avatar: string | null;
}

export interface PersonalInfo {
    name: string;
    dob: string | null;
    email: string;
    phone: string;
}

export interface AddressInfo {
    address: string | null;
}

export interface ProfileData {
    profile: AccountProfile;
    personal: PersonalInfo;
    address: AddressInfo;
}
