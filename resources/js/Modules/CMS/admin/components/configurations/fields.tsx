import { ArrowUpTrayIcon, PhotoIcon } from '@heroicons/react/24/outline';
import clsx from 'clsx';
import type {
    InputHTMLAttributes,
    ReactNode,
    TextareaHTMLAttributes,
} from 'react';
import {
    FieldError,
    formInputClass,
    formLabelClass,
    lineButtonClass,
} from '@/Core/Admin/components/Form';
import { NumberInput } from '@/Core/Shared/components/number-input';
import type { NumberInputProps } from '@/Core/Shared/components/number-input';

/** The admin design's input, outlined red while it has an error. */
const fieldClasses = (error?: string) =>
    clsx(formInputClass, error && 'border-[#C8372D]');

interface FieldWrapperProps {
    id: string;
    label?: ReactNode;
    error?: string;
    children: ReactNode;
}

function FieldWrapper({ id, label, error, children }: FieldWrapperProps) {
    return (
        <div className="flex flex-col">
            {label && (
                <label htmlFor={id} className={formLabelClass}>
                    {label}
                </label>
            )}
            <div className="flex flex-col">{children}</div>
            <FieldError message={error} />
        </div>
    );
}

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
    id: string;
    label: ReactNode;
    error?: string;
}

export function TextField({
    id,
    label,
    error,
    className,
    ...props
}: TextFieldProps) {
    return (
        <FieldWrapper id={id} label={label} error={error}>
            <input
                id={id}
                className={clsx(fieldClasses(error), className)}
                {...props}
            />
        </FieldWrapper>
    );
}

interface NumberFieldProps extends Omit<NumberInputProps, 'unstyled'> {
    id: string;
    label: ReactNode;
    error?: string;
}

export function NumberField({
    id,
    label,
    error,
    className,
    ...props
}: NumberFieldProps) {
    return (
        <FieldWrapper id={id} label={label} error={error}>
            <NumberInput
                id={id}
                unstyled
                className={clsx(fieldClasses(error), className)}
                {...props}
            />
        </FieldWrapper>
    );
}

interface TextareaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    id: string;
    label?: ReactNode;
    error?: string;
}

export function TextareaField({
    id,
    label,
    error,
    className,
    ...props
}: TextareaFieldProps) {
    return (
        <FieldWrapper id={id} label={label} error={error}>
            <textarea
                id={id}
                className={clsx(
                    fieldClasses(error),
                    'h-auto resize-none py-3',
                    className,
                )}
                {...props}
            />
        </FieldWrapper>
    );
}

interface FileFieldProps {
    id: string;
    label: ReactNode;
    accept?: string;
    preview?: string | null;
    previewClassName?: string;
    error?: string;
    onChange: (file: File | null) => void;
}

export function FileField({
    id,
    label,
    accept,
    preview,
    previewClassName,
    error,
    onChange,
}: FileFieldProps) {
    return (
        <div className="flex flex-col">
            <label htmlFor={id} className={formLabelClass}>
                {label}
            </label>
            <div className="flex flex-col">
                {preview && (
                    <img
                        src={preview}
                        alt={typeof label === 'string' ? label : undefined}
                        className={clsx(
                            'mb-2 self-start object-contain',
                            previewClassName,
                        )}
                    />
                )}
                <input
                    id={id}
                    type="file"
                    accept={accept}
                    onChange={(e) => onChange(e.target.files?.[0] ?? null)}
                    className="block w-full rounded-[10px] border border-[#DADFE5] bg-white px-3 py-2 text-[15px] text-[#1B222B] file:mr-3 file:rounded-[8px] file:border-0 file:bg-[#EEF1F4] file:px-3 file:py-1.5 file:font-bold focus:border-[#1F5FBF] focus:outline-none"
                />
            </div>
            <FieldError message={error} />
        </div>
    );
}

interface ImageUploadFieldProps {
    id: string;
    label: string;
    hint: string;
    accept?: string;
    preview?: string | null;
    fileName?: string | null;
    /** Tailwind classes sizing the preview image inside the fixed-height preview panel. */
    imageClassName: string;
    error?: string;
    onChange: (file: File | null) => void;
}

/**
 * Card-style image picker: a fixed-height panel that shows the whole image
 * uncropped (object-contain) at its natural aspect ratio, with an
 * upload/change button and the chosen file name underneath.
 */
export function ImageUploadField({
    id,
    label,
    hint,
    accept,
    preview,
    fileName,
    imageClassName,
    error,
    onChange,
}: ImageUploadFieldProps) {
    return (
        <div className="flex flex-col">
            <div
                className={clsx(
                    'flex h-full flex-col rounded-[12px] border bg-white p-4',
                    error ? 'border-[#C8372D]' : 'border-[#DADFE5]',
                )}
            >
                <div>
                    <p className="text-[15px] font-bold text-[#1B222B]">
                        {label}
                    </p>
                    <p className="mt-0.5 text-sm text-[#58636F]">{hint}</p>
                </div>

                <div className="mt-3 flex h-40 items-center justify-center rounded-[10px] bg-[#EEF1F4] p-4">
                    {preview ? (
                        <img
                            src={preview}
                            alt={label}
                            className={clsx('object-contain', imageClassName)}
                        />
                    ) : (
                        <div className="flex flex-col items-center text-[#8F99A4]">
                            <PhotoIcon className="size-10" strokeWidth={1} />
                            <span className="mt-1 text-xs">
                                No {label.toLowerCase()} uploaded
                            </span>
                        </div>
                    )}
                </div>

                <div className="mt-3 flex items-center gap-3">
                    <label
                        htmlFor={id}
                        className={clsx(lineButtonClass, 'shrink-0')}
                    >
                        <ArrowUpTrayIcon className="size-4" />
                        {preview ? 'Change' : 'Upload'}
                    </label>
                    <span className="truncate text-sm text-[#58636F]">
                        {fileName ??
                            (preview ? 'Current file' : 'No file chosen')}
                    </span>
                    <input
                        id={id}
                        type="file"
                        accept={accept}
                        className="sr-only"
                        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
                    />
                </div>
            </div>
            <FieldError message={error} />
        </div>
    );
}
