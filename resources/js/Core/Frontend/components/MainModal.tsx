import { Button, Dialog, DialogPanel } from '@headlessui/react';
import React from 'react';
import { IoClose } from 'react-icons/io5';

// Types
interface MainModalProps {
    children: React.ReactNode;
    modalOpen: boolean;
    handleCloseModal: () => void;
    bottomCloseBtn?: boolean;
}

const MainModal: React.FC<MainModalProps> = ({
    children,
    modalOpen,
    handleCloseModal,
}) => {
    return (
        <Dialog
            as="div"
            open={modalOpen}
            onClose={handleCloseModal}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
        >
            <div className="fixed inset-0 z-10 flex items-center justify-center p-3 sm:p-4">
                {/* The panel is sized by the viewport, never by its content: as a flex item
                    it would otherwise be laid out at its max-content width and only shrink
                    back to min-content, which one long unbroken product name pushes past the
                    screen edge. `w-full` + `max-w-*` fixes the width, and `min-w-0` lets the
                    inner scroll containers (and any `truncate`) actually take effect. */}
                <DialogPanel className="relative max-h-full w-full max-w-4xl min-w-0 overflow-hidden rounded-xl bg-background shadow-lg">
                    <div className="absolute top-2 right-3 z-20">
                        <Button
                            className="relative z-10 cursor-pointer rounded-md bg-red-500 p-2 text-end hover:bg-red-600"
                            onClick={handleCloseModal}
                        >
                            <IoClose className="text-lg text-white" />
                        </Button>
                    </div>
                    {/* Modal Content */}
                    <div className="max-h-[90vh] overflow-x-hidden overflow-y-auto p-5 lg:p-8">
                        {children}
                    </div>
                </DialogPanel>
            </div>
        </Dialog>
    );
};

export default MainModal;
