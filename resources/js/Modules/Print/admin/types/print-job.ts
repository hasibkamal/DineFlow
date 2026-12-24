/** Mirrors `App\Modules\Print\Enums\PrintKind`. */
export type PrintKind = 'kitchen' | 'bill' | 'receipt' | 'cancel';

/** Mirrors `App\Modules\Print\Enums\PrintStatus`. */
export type PrintStatus =
    | 'waiting'
    | 'queued'
    | 'printed'
    | 'failed'
    | 'dismissed';

/** A ticket sent to the printer, from `PrintJobResource`. */
export interface PrintJob {
    id: number;
    order_id: number;
    round_id: number | null;
    kind: PrintKind;
    kind_label: string;
    copies: number;
    status: PrintStatus;
    status_label: string;
    attempts: number;
    error: string | null;
    created_at: string | null;
    printed_at: string | null;
}
