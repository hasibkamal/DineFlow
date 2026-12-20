import {
    Dialog,
    DialogPanel,
    Popover,
    PopoverButton,
    PopoverPanel,
    Transition,
    TransitionChild,
} from '@headlessui/react';
import type { PopoverPanelProps } from '@headlessui/react';
import clsx from 'clsx';
import type { ReactNode } from 'react';

import { useDisclosure } from '@/Core/Admin/composables/useDisclosure';
import { useMediaQuery } from '@/Core/Admin/composables/useMediaQuery';

import { Button } from './Button';

export type AnchorPosition = PopoverPanelProps['anchor'];

interface BaseFilterProps {
    children: ReactNode;
    buttonContent: ReactNode;
    classNames?: {
        button?: string;
    };
}

interface ResponsiveFilterProps extends BaseFilterProps {
    anchor?: AnchorPosition;
}

type MobileViewProps = BaseFilterProps;

interface DesktopViewProps extends BaseFilterProps {
    anchor: AnchorPosition;
}

export function ResponsiveFilter({
    children,
    buttonContent,
    anchor,
    classNames,
}: ResponsiveFilterProps) {
    const smAndDown = !useMediaQuery('(min-width: 768px)');

    const View = smAndDown ? MobileView : DesktopView;

    return (
        <View
            buttonContent={buttonContent}
            anchor={anchor}
            classNames={classNames}
        >
            {children}
        </View>
    );
}

function MobileView({ children, buttonContent, classNames }: MobileViewProps) {
    const [isOpen, { open, close }] = useDisclosure(false);

    return (
        <>
            <Button
                variant="outlined"
                className={clsx(
                    'h-8 gap-2 px-2.5 text-xs whitespace-nowrap',
                    isOpen
                        ? 'border-primary-600 ring-3 ring-primary-500/50'
                        : 'border-dashed',
                    classNames?.button,
                )}
                onClick={open}
            >
                {buttonContent}
            </Button>
            <Transition
                appear
                show={isOpen}
                as={Dialog}
                className="relative z-100"
                onClose={close}
            >
                <TransitionChild
                    as="div"
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                    className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity"
                />
                <TransitionChild
                    as={DialogPanel}
                    enter="ease-out transform-gpu transition-transform duration-200"
                    enterFrom="translate-y-full"
                    enterTo="translate-y-0"
                    leave="ease-in transform-gpu transition-transform duration-200"
                    leaveFrom="translate-y-0"
                    leaveTo="translate-y-full"
                    className="fixed bottom-0 left-0 flex w-full transform-gpu flex-col rounded-t-2xl bg-white transition-transform duration-200"
                >
                    {children}
                </TransitionChild>
            </Transition>
        </>
    );
}

function DesktopView({
    children,
    buttonContent,
    anchor = { to: 'bottom start', gap: 12 },
    classNames,
}: DesktopViewProps) {
    return (
        <Popover>
            {({ open }) => (
                <>
                    <PopoverButton
                        as={Button}
                        variant="outlined"
                        className={clsx(
                            'h-8 gap-2 px-2.5 text-xs whitespace-nowrap',
                            open
                                ? 'border-primary-600 ring-3 ring-primary-500/50'
                                : 'border-dashed',
                            classNames?.button,
                        )}
                    >
                        {buttonContent}
                    </PopoverButton>
                    <Transition
                        as={PopoverPanel}
                        enter="transition ease-out"
                        enterFrom="opacity-0 translate-y-2"
                        enterTo="opacity-100 translate-y-0"
                        leave="transition ease-in"
                        leaveFrom="opacity-100 translate-y-0"
                        leaveTo="opacity-0 translate-y-2"
                        anchor={anchor}
                        className="z-100 flex w-fit flex-col rounded-md border border-gray-300 bg-white shadow-lg shadow-gray-200/50 ring-primary-500/50 outline-hidden focus-visible:ring-3 focus-visible:outline-hidden"
                    >
                        <div className="flex flex-col overflow-hidden">
                            {children}
                        </div>
                    </Transition>
                </>
            )}
        </Popover>
    );
}
