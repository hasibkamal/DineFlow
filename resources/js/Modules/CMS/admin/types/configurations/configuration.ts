export type ConfigurationStatus = 'active' | 'inactive';

export interface Configuration {
    id: number;
    restaurant_name: string | null;
    logo: string | null;
    /** Invoice registration number on receipts: T and 13 digits. */
    registration_number: string | null;
    /** The receipt's closing line and second closing line. */
    receipt_footer: string | null;
    receipt_credit: string | null;
    /** Tax included in prices, in percent. */
    tax_dine_in: number;
    tax_takeout: number;
    /** Receipt paper width in mm. */
    paper_width: 58 | 80;
    auto_print_kitchen: boolean;
    auto_print_receipt: boolean;
    kitchen_prices: boolean;
    status: ConfigurationStatus | null;
    is_archive: boolean;
    created_by: number | null;
    updated_by: number | null;
    created_at: string;
    updated_at: string;
}

export interface ConfigurationFormData {
    restaurant_name: string;
    logo: File | null;
    registration_number: string;
    receipt_footer: string;
    receipt_credit: string;
    tax_dine_in: number | '';
    tax_takeout: number | '';
    paper_width: 58 | 80;
    auto_print_kitchen: boolean;
    auto_print_receipt: boolean;
    kitchen_prices: boolean;
    status: ConfigurationStatus;
    is_archive: boolean;
    _method: string;
}
