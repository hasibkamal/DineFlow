import { router } from '@inertiajs/react';
import { useState } from 'react';
import { NumberInput } from '@/Core/Shared/components/number-input';

const UNITS = [
    'Meter(s)',
    'Kilogram(s)',
    'Piece(s)',
    'Set(s)',
    'Pair(s)',
    'Ton(s)',
    'Liter(s)',
    'Box(es)',
    'Carton(s)',
    'Roll(s)',
];

const HomeQuotation = () => {
    const [form, setForm] = useState({
        product: '',
        description: '',
        quantity: '',
        unit: 'Meter(s)',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        router.visit('/rfqs/create', {
            data: {
                productName: form.product,
                details: form.description,
                quantity: form.quantity,
                unit: form.unit,
            },
        });
    };

    return (
        <div className="mx-auto max-w-screen-2xl px-3 py-5 sm:px-10">
            <div className="relative overflow-hidden rounded-3xl">
                {/* Background image */}
                <img
                    src="/images/service_quotation_bg.jpg"
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover object-center"
                />

                <div className="relative flex flex-col items-start gap-6 px-4 py-6 sm:px-8 sm:py-8 lg:flex-row lg:px-16 lg:py-10">
                    {/* Left: content */}
                    <div className="flex-1">
                        <h2 className="mb-3 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl lg:text-4xl">
                            EASY SOURCING
                        </h2>
                        <p className="mb-4 text-sm text-gray-700 sm:text-base">
                            An easy way to post your sourcing requests and get
                            quotes.
                        </p>
                        <ul className="mb-5 space-y-1 text-sm text-gray-700 lg:text-base">
                            <li>One request, multiple quotes</li>
                            <li>Verified suppliers matching</li>
                            <li>Quotes comparison and sample request</li>
                        </ul>
                        <a
                            href="#"
                            className="inline-flex items-center gap-1 text-sm font-semibold text-gray-900 hover:underline lg:text-base"
                        >
                            Learn More <span aria-hidden>›</span>
                        </a>
                    </div>

                    {/* Right: quotation form card */}
                    <div className="w-full shrink-0 rounded-3xl bg-white p-5 shadow-lg sm:p-6 lg:w-110">
                        <h3 className="mb-4 text-base font-semibold text-gray-900 sm:text-lg">
                            Want to get quotations?
                        </h3>
                        <form
                            onSubmit={handleSubmit}
                            className="flex flex-col gap-3"
                        >
                            <input
                                type="text"
                                placeholder="Product Name or Keywords"
                                value={form.product}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        product: e.target.value,
                                    })
                                }
                                className="w-full rounded-sm border border-gray-300 px-3 py-2 text-sm text-gray-700 placeholder-gray-400 focus:border-primary focus:outline-none"
                            />
                            <textarea
                                placeholder="Product Description"
                                rows={3}
                                value={form.description}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        description: e.target.value,
                                    })
                                }
                                className="w-full resize-none rounded-sm border border-gray-300 px-3 py-2 text-sm text-gray-700 placeholder-gray-400 focus:border-primary focus:outline-none"
                            />
                            <div className="flex flex-col gap-2 sm:flex-row">
                                <NumberInput
                                    unstyled
                                    placeholder="Purchase Quantity"
                                    value={form.quantity}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            quantity: e.target.value,
                                        })
                                    }
                                    className="flex-1 rounded-sm border border-gray-300 px-3 py-2 text-sm text-gray-700 placeholder-gray-400 focus:border-primary focus:outline-none"
                                />
                                <select
                                    value={form.unit}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            unit: e.target.value,
                                        })
                                    }
                                    className="rounded-sm border border-gray-300 bg-white px-2 py-2 text-sm text-gray-700 focus:border-primary focus:outline-none"
                                >
                                    {UNITS.map((u) => (
                                        <option key={u} value={u}>
                                            {u}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <button
                                type="submit"
                                className="mt-1 w-full self-start rounded-full border border-gray-900 bg-white px-4 py-1.5 text-xs font-medium text-gray-900 transition-colors hover:bg-gray-900 hover:text-white active:bg-gray-800 sm:w-auto md:px-5 md:py-2 md:text-sm"
                            >
                                Post Your Request Now
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HomeQuotation;
