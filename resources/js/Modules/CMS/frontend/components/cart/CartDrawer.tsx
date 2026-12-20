import {
    Dialog,
    DialogPanel,
    Transition,
    TransitionChild,
} from '@headlessui/react';
import React, { Fragment } from 'react';

// Internal imports
import Cart from '@/Modules/CMS/frontend/components/cart/Cart';

// Types
interface CartDrawerProps {
    open: boolean;
    setOpen: (open: boolean) => void;
}

const CartDrawer: React.FC<CartDrawerProps> = ({ open, setOpen }) => {
    return (
        <Transition show={open} as={Fragment}>
            <Dialog as="div" className="relative z-40" onClose={setOpen}>
                {/* Overlay with opacity transition */}
                <TransitionChild
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/50" />
                </TransitionChild>
                <div className="drawer-content-wrapper">
                    <div className="drawer-content">
                        <div className="pointer-events-none fixed top-0 right-0 flex h-dvh max-w-full">
                            <TransitionChild
                                as={Fragment}
                                enter="transform transition ease-in-out duration-200"
                                enterFrom="translate-x-full"
                                enterTo="translate-x-0"
                                leave="transform transition ease-in-out duration-200"
                                leaveFrom="translate-x-0"
                                leaveTo="translate-x-full"
                            >
                                <DialogPanel className="pointer-events-auto h-full">
                                    <Cart setOpen={setOpen} />
                                </DialogPanel>
                            </TransitionChild>
                        </div>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
};

export default CartDrawer;
