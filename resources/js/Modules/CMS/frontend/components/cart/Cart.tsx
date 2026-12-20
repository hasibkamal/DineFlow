import { router } from '@inertiajs/react';
import { useState } from 'react';
import { BiGitCompare } from 'react-icons/bi';
import { FiShoppingCart, FiMail, FiFileText } from 'react-icons/fi';
import { IoBagCheckOutline, IoClose } from 'react-icons/io5';
import { toast } from 'sonner';

// Internal imports
import { useCartStore } from '@/Core/Frontend/stores/useCartStore';
import CartItem from '@/Modules/CMS/frontend/components/cart/CartItem';

interface CartProps {
    setOpen: (open: boolean) => void;
}

const MIN_COMPARE_ITEMS = 2;
const MAX_COMPARE_ITEMS = 4;

const Cart = ({ setOpen }: CartProps) => {
    const { isEmpty, items, totalItems } = useCartStore();

    const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());

    const allSelected = items.length > 0 && selectedItems.size === items.length;

    const toggleSelectItem = (itemId: string) => {
        const newSelected = new Set(selectedItems);

        if (newSelected.has(itemId)) {
            newSelected.delete(itemId);
        } else {
            newSelected.add(itemId);
        }

        setSelectedItems(newSelected);
    };

    const toggleSelectAll = () => {
        if (allSelected) {
            setSelectedItems(new Set());
        } else {
            setSelectedItems(new Set(items.map((item) => item.id)));
        }
    };

    const handleCompare = () => {
        const chosen = items.filter((item) => selectedItems.has(item.id));

        if (chosen.length < MIN_COMPARE_ITEMS) {
            toast.error(`At least ${MIN_COMPARE_ITEMS} products required`, {
                description: `Please select ${MIN_COMPARE_ITEMS} to ${MAX_COMPARE_ITEMS} products from your cart to compare.`,
            });

            return;
        }

        if (chosen.length > MAX_COMPARE_ITEMS) {
            toast.error('Maximum 4 products allowed', {
                description: `You can compare up to ${MAX_COMPARE_ITEMS} products at a time. Please deselect ${chosen.length - MAX_COMPARE_ITEMS} item${chosen.length - MAX_COMPARE_ITEMS > 1 ? 's' : ''} to continue.`,
            });

            return;
        }

        router.get(
            '/compare',
            {
                items: chosen.map((item) => ({
                    product_id:
                        typeof item.product_id === 'string' ||
                        typeof item.product_id === 'number'
                            ? String(item.product_id)
                            : item.id,
                })),
            },
            { queryStringArrayFormat: 'indices' },
        );
        setOpen(false);
    };

    const handleQuotation = () => {
        const chosen = items.filter((item) => selectedItems.has(item.id));

        if (chosen.length === 0) {
            toast.error('Please select at least 1 product', {
                description:
                    'Select the products from your cart you want a quotation for.',
            });

            return;
        }

        router.get(
            '/quotation',
            {
                items: chosen.map((item) => ({
                    product_id:
                        typeof item.product_id === 'string' ||
                        typeof item.product_id === 'number'
                            ? String(item.product_id)
                            : item.id,
                    quantity: item.quantity,
                    unit: (item.unit as string | undefined) ?? '',
                })),
            },
            { queryStringArrayFormat: 'indices' },
        );
        setOpen(false);
    };

    const handleInquiry = () => {
        const chosen = items.filter((item) => selectedItems.has(item.id));

        if (chosen.length === 0) {
            router.visit('/inquiries/create');
            setOpen(false);

            return;
        }

        router.get(
            '/inquiries/create',
            {
                items: chosen.map((item) => ({
                    product_id:
                        typeof item.product_id === 'string' ||
                        typeof item.product_id === 'number'
                            ? String(item.product_id)
                            : item.id,
                    quantity: item.quantity,
                    unit: (item.unit as string | undefined) ?? '',
                })),
            },
            { queryStringArrayFormat: 'indices' },
        );
        setOpen(false);
    };

    const handleOrderRequest = () => {
        const chosen = items.filter((item) => selectedItems.has(item.id));

        if (chosen.length === 0) {
            toast.error('Please select at least 1 product', {
                description:
                    'Select the products from your cart you want to order.',
            });

            return;
        }

        router.get(
            '/order-requests/create',
            {
                items: chosen.map((item) => ({
                    product_id:
                        typeof item.product_id === 'string' ||
                        typeof item.product_id === 'number'
                            ? String(item.product_id)
                            : item.id,
                    quantity: item.quantity,
                    unit: (item.unit as string | undefined) ?? '',
                })),
            },
            { queryStringArrayFormat: 'indices' },
        );
        setOpen(false);
    };

    return (
        <div className="flex h-dvh max-h-dvh w-screen max-w-2xl flex-col overflow-hidden bg-card shadow-2xl">
            <div className="relative flex w-full shrink-0 items-center justify-between border-b border-border bg-card px-5 py-4">
                <h2 className="m-0 flex items-center gap-2.5 text-lg font-semibold text-foreground">
                    <span className="inline-flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <FiShoppingCart
                            aria-hidden="true"
                            className="size-5 shrink-0"
                        />
                    </span>
                    <span>Cart</span>
                    {!isEmpty && (
                        <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-2 text-xs font-semibold text-primary-foreground tabular-nums">
                            {totalItems}
                        </span>
                    )}
                </h2>
                <button
                    onClick={() => setOpen(false)}
                    aria-label="Close cart"
                    className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus:outline-none"
                >
                    <IoClose className="size-5" />
                </button>
            </div>
            <div className="scrollbar-hide min-h-0 w-full flex-1 overflow-y-auto p-4 lg:p-5">
                {isEmpty ? (
                    <div className="flex h-full flex-col justify-center">
                        <div className="flex flex-col items-center text-center">
                            <img
                                className="size-36 flex-none rounded-md object-contain opacity-90"
                                src="/no-result.svg"
                                alt="no-result"
                                width={400}
                                height={380}
                            />
                            <h3 className="pt-5 text-lg font-semibold text-foreground">
                                Your cart is empty
                            </h3>
                            <p className="max-w-xs px-6 pt-2 text-center text-sm text-muted-foreground">
                                No items added in your cart. Please add product
                                to your cart list.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col gap-1">
                        {items.map((item, i) => (
                            <div
                                key={i + 1}
                                className="flex items-start gap-2 sm:gap-3"
                            >
                                <input
                                    type="checkbox"
                                    checked={selectedItems.has(item.id)}
                                    onChange={() => toggleSelectItem(item.id)}
                                    className="mt-3 size-3.5 shrink-0 cursor-pointer rounded border border-border accent-blue-600 focus:outline-none sm:mt-4 sm:size-4"
                                    aria-label={`Select ${item.title}`}
                                />
                                <div className="min-w-0 flex-1">
                                    <CartItem
                                        item={
                                            item as unknown as Parameters<
                                                typeof CartItem
                                            >[0]['item']
                                        }
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            <div className="shrink-0 border-t border-border bg-card p-3 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    {!isEmpty && (
                        <>
                            <label className="flex cursor-pointer items-center gap-2 select-none">
                                <input
                                    type="checkbox"
                                    checked={allSelected}
                                    onChange={toggleSelectAll}
                                    className="size-4 shrink-0 cursor-pointer rounded border border-border accent-blue-600 focus:outline-none"
                                    aria-label="Select all items"
                                />
                                <span className="text-sm font-medium text-muted-foreground">
                                    Select All
                                    {selectedItems.size > 0 &&
                                        ` (${selectedItems.size}/${items.length})`}
                                </span>
                            </label>
                            <div className="border-t border-border sm:hidden" />
                        </>
                    )}
                    <div className="flex flex-wrap justify-center gap-2 sm:justify-end">
                        <button
                            type="button"
                            onClick={handleOrderRequest}
                            className="relative inline-flex h-auto cursor-pointer items-center justify-center gap-1.5 rounded-3xl bg-primary px-3 py-2 text-sm font-medium text-primary-foreground shadow-sm shadow-primary/30 transition-colors hover:bg-primary/90 focus:outline-none sm:px-3.5"
                        >
                            <IoBagCheckOutline className="size-4 shrink-0" />
                            Order
                        </button>
                        <button
                            type="button"
                            onClick={handleCompare}
                            className="relative inline-flex h-auto cursor-pointer items-center justify-center gap-1.5 rounded-3xl border border-primary bg-card px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/5 focus:outline-none sm:px-3.5"
                        >
                            <BiGitCompare className="size-4 shrink-0" />
                            Compare
                        </button>
                        <button
                            type="button"
                            onClick={handleQuotation}
                            className="relative inline-flex h-auto cursor-pointer items-center justify-center gap-1.5 rounded-3xl border border-primary bg-card px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/5 focus:outline-none sm:px-3.5"
                        >
                            <FiFileText className="size-4 shrink-0" />
                            Quotation
                        </button>
                        <button
                            type="button"
                            onClick={handleInquiry}
                            className="relative inline-flex h-auto cursor-pointer items-center justify-center gap-1.5 rounded-3xl border border-primary bg-card px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/5 focus:outline-none sm:px-3.5"
                        >
                            <FiMail className="size-4 shrink-0" />
                            Inquiry
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;
