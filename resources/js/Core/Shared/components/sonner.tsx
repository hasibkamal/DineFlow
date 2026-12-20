import { useFlashToast } from '@/Core/Shared/composables/useFlashToast';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

function Toaster({ ...props }: ToasterProps) {
    useFlashToast();

    return (
        <Sonner
            theme="light"
            className="toaster group"
            position="bottom-right"
            closeButton
            gap={12}
            toastOptions={{
                duration: 4000,
                classNames: {
                    toast: 'shadow-xl! backdrop-blur-sm gap-3!',
                    title: 'font-semibold! leading-snug',
                    description: 'opacity-80!',
                    icon: 'size-5! shrink-0',
                    success: '[&_[data-icon]]:text-emerald-600!',
                    error: '[&_[data-icon]]:text-red-600!',
                    warning: '[&_[data-icon]]:text-amber-600!',
                    info: '[&_[data-icon]]:text-blue-600!',
                },
            }}
            style={
                {
                    '--normal-bg': 'var(--popover)',
                    '--normal-text': 'var(--popover-foreground)',
                    '--normal-border': 'var(--border)',
                    '--border-radius': 'var(--radius-lg)',
                } as React.CSSProperties
            }
            {...props}
        />
    );
}

export { Toaster };
