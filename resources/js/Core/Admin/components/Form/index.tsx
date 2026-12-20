import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';
import { Head, Link } from '@inertiajs/react';
import clsx from 'clsx';
import type {
    FormHTMLAttributes,
    InputHTMLAttributes,
    ReactNode,
    SelectHTMLAttributes,
    TextareaHTMLAttributes,
} from 'react';

import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';

/**
 * The admin design's form kit: the white card, bold labels, tall inputs,
 * on/off switches and full-width submit button used by every add/edit form.
 */

export const formLabelClass =
    'mb-1.5 block text-[15px] font-bold text-[#1B222B]';

export const formInputClass =
    'h-12 w-full rounded-[10px] border border-[#DADFE5] bg-white px-3.5 text-[16px] text-[#1B222B] placeholder:text-[#8F99A4] focus:border-[#1F5FBF] focus:outline-none disabled:bg-[#F4F6F8] disabled:text-[#58636F] aria-invalid:border-[#C8372D]';

export const lineButtonClass =
    'inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[9px] border border-[#DADFE5] bg-white px-3 text-[15px] font-bold text-[#1B222B] hover:bg-[#F4F6F8] disabled:opacity-60';

export function FieldError({ message }: { message?: string | null }) {
    return message ? (
        <p role="alert" className="mt-1 text-sm font-semibold text-[#C8372D]">
            {message}
        </p>
    ) : null;
}

/**
 * A page holding one form. A sub-page (one with a back link) gets its own
 * heading; a top-level page relies on the admin header's title.
 */
export function FormPage({
    title,
    back,
    children,
    wide = false,
}: {
    title: string;
    back?: { href: string; label: string };
    children: ReactNode;
    wide?: boolean;
}) {
    return (
        <>
            <Head title={title} />
            <div className="px-(--margin-x) pb-8">
                {back && (
                    <>
                        <BackLink href={back.href} label={back.label} />
                        <h2 className="mb-3 text-xl font-extrabold text-[#1B222B]">
                            {title}
                        </h2>
                    </>
                )}
                <div className={wide ? 'max-w-[760px]' : 'max-w-[560px]'}>
                    {children}
                </div>
            </div>
        </>
    );
}

export function BackLink({ href, label }: { href: string; label: string }) {
    return (
        <Link
            href={href}
            className="mb-3 inline-flex min-h-10 items-center gap-1.5 text-[15px] font-bold text-[#1F5FBF] hover:underline"
        >
            <NavIcon name="back" className="size-[18px]" />
            {label}
        </Link>
    );
}

/**
 * The white form card. `bare` drops the card frame, for a form already sitting
 * inside a {@link FormDialog}.
 */
export function FormCard({
    className,
    children,
    bare = false,
    ...props
}: FormHTMLAttributes<HTMLFormElement> & { bare?: boolean }) {
    return (
        <form
            noValidate
            autoComplete="off"
            {...props}
            className={clsx(
                !bare &&
                    'rounded-[14px] border border-[#DADFE5] bg-white p-5 sm:p-6',
                className,
            )}
        >
            {children}
        </form>
    );
}

/**
 * The design's dialog: a dimmed overlay with a rounded white panel, its title
 * and a close button; on phones it rises from the bottom as a sheet.
 */
export function FormDialog({
    open,
    onClose,
    title,
    description,
    children,
}: {
    open: boolean;
    onClose: () => void;
    title: string;
    description?: ReactNode;
    children: ReactNode;
}) {
    return (
        <Dialog open={open} onClose={onClose} className="relative z-80">
            <div
                aria-hidden="true"
                className="fixed inset-0 bg-[rgba(20,28,38,0.62)]"
            />
            <div className="fixed inset-0 grid place-items-end overflow-y-auto sm:place-items-center sm:p-4">
                <DialogPanel className="momo-admin grid max-h-[94dvh] w-full gap-3.5 overflow-y-auto rounded-t-[20px] bg-white px-4 pt-[18px] pb-4 sm:max-h-[calc(100dvh-32px)] sm:w-[min(440px,100%)] sm:rounded-[22px] sm:p-5">
                    <header className="flex items-start justify-between gap-3">
                        <div>
                            <DialogTitle className="text-[21px] font-extrabold text-[#1B222B]">
                                {title}
                            </DialogTitle>
                            {description && (
                                <p className="text-[15px] text-[#58636F]">
                                    {description}
                                </p>
                            )}
                        </div>
                        <button
                            type="button"
                            aria-label="Close"
                            onClick={onClose}
                            className="-mt-2 -mr-2 grid size-11 flex-none cursor-pointer place-items-center rounded-[10px] text-[#1B222B] hover:bg-[#E8F0FB]"
                        >
                            <NavIcon name="close" className="size-[22px]" />
                        </button>
                    </header>
                    {children}
                </DialogPanel>
            </div>
        </Dialog>
    );
}

/** A titled group inside a longer form card. */
export function FormSection({
    title,
    description,
    children,
}: {
    title: string;
    description?: string;
    children: ReactNode;
}) {
    return (
        <section className="border-t border-[#DADFE5] pt-5 first:border-t-0 first:pt-0 [&+&]:mt-5">
            <h3 className="text-[17px] font-extrabold text-[#1B222B]">
                {title}
            </h3>
            {description && (
                <p className="mt-0.5 text-[15px] text-[#58636F]">
                    {description}
                </p>
            )}
            <div className="mt-3 space-y-4">{children}</div>
        </section>
    );
}

/** A label, its control and the control's error. */
export function FormField({
    id,
    label,
    error,
    hint,
    className,
    children,
}: {
    id: string;
    label: ReactNode;
    error?: string | null;
    hint?: ReactNode;
    className?: string;
    children: ReactNode;
}) {
    return (
        <div className={className}>
            <label htmlFor={id} className={formLabelClass}>
                {label}
            </label>
            {children}
            {hint && !error && (
                <p className="mt-1 text-sm text-[#58636F]">{hint}</p>
            )}
            <FieldError message={error} />
        </div>
    );
}

type Invalid = { invalid?: boolean };

export function FormInput({
    invalid,
    className,
    ...props
}: InputHTMLAttributes<HTMLInputElement> & Invalid) {
    return (
        <input
            {...props}
            aria-invalid={invalid || undefined}
            className={clsx(formInputClass, className)}
        />
    );
}

export function FormSelect({
    invalid,
    className,
    children,
    ...props
}: SelectHTMLAttributes<HTMLSelectElement> & Invalid) {
    return (
        <select
            {...props}
            aria-invalid={invalid || undefined}
            className={clsx(formInputClass, className)}
        >
            {children}
        </select>
    );
}

export function FormTextarea({
    invalid,
    className,
    ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & Invalid) {
    return (
        <textarea
            rows={3}
            {...props}
            aria-invalid={invalid || undefined}
            className={clsx(formInputClass, 'h-auto py-3', className)}
        />
    );
}

/** The design's on/off switch: a native checkbox styled as a pill. */
export function FormSwitch(
    props: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>,
) {
    return (
        <input
            type="checkbox"
            role="switch"
            {...props}
            className="relative h-7 w-[46px] flex-none cursor-pointer appearance-none rounded-full bg-[#AEB8C3] transition-colors after:absolute after:top-[3px] after:left-[3px] after:size-[22px] after:rounded-full after:bg-white after:transition-transform after:content-[''] checked:bg-[#1F5FBF] checked:after:translate-x-[18px] disabled:cursor-not-allowed disabled:opacity-60"
        />
    );
}

/** A full-width row with a label on the left and a switch on the right. */
export function SwitchRow({
    label,
    checked,
    onChange,
    error,
    disabled,
}: {
    label: ReactNode;
    checked: boolean;
    onChange: (checked: boolean) => void;
    error?: string | null;
    disabled?: boolean;
}) {
    return (
        <div>
            <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4 border-t border-[#DADFE5] pt-4 text-[16px] font-semibold text-[#1B222B]">
                {label}
                <FormSwitch
                    checked={checked}
                    disabled={disabled}
                    onChange={(e) => onChange(e.target.checked)}
                />
            </label>
            <FieldError message={error} />
        </div>
    );
}

export function SubmitButton({
    processing,
    children,
    className,
}: {
    processing?: boolean;
    children: ReactNode;
    className?: string;
}) {
    return (
        <button
            type="submit"
            disabled={processing}
            className={clsx(
                'mt-5 h-12 w-full cursor-pointer rounded-[10px] bg-[#1F5FBF] text-[16px] font-bold text-white hover:bg-[#184C99] disabled:cursor-wait disabled:opacity-60',
                className,
            )}
        >
            {children}
        </button>
    );
}
