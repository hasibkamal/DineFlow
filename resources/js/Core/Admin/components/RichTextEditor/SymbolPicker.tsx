import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import type { Editor } from '@tiptap/react';
import { Omega } from 'lucide-react';

import { toolbarButtonClasses } from './ToolbarButton';

/**
 * Characters that come up writing engineering specifications — Greek letters,
 * operators, and the units/exponents that aren't reachable from a keyboard.
 * One flat grid, in the order given, rather than grouped: the list is short
 * enough to scan at a glance and headings would only make it taller.
 */
const SYMBOLS = [
    'ρ',
    'µ',
    'η',
    'ν',
    'λ',
    'ω',
    'Ω',
    'π',
    'α',
    'β',
    'θ',
    'Δ',
    '∂',
    '∇',
    'Σ',
    '∫',
    '°',
    '²',
    '³',
    '±',
    '≤',
    '≥',
    '≈',
    '≠',
    '√',
    '∞',
    '·',
    '×',
    '÷',
    '→',
    '∴',
    '∝',
];

interface SymbolPickerProps {
    editor: Editor;
    disabled?: boolean;
}

/** Popover grid of insertable characters. */
export function SymbolPicker({ editor, disabled }: SymbolPickerProps) {
    return (
        <Popover className="relative">
            {({ close }) => (
                <>
                    <PopoverButton
                        disabled={disabled}
                        aria-label="Insert symbol"
                        title="Insert symbol"
                        className={toolbarButtonClasses()}
                    >
                        <Omega className="size-4" />
                    </PopoverButton>

                    <PopoverPanel
                        anchor={{ to: 'bottom start', gap: 8 }}
                        className="z-100 rounded-lg border border-gray-300 bg-white p-2 shadow-lg shadow-gray-200/50 outline-none"
                    >
                        <div className="grid grid-cols-8 gap-0.5">
                            {SYMBOLS.map((symbol) => (
                                <button
                                    key={symbol}
                                    type="button"
                                    aria-label={`Insert ${symbol}`}
                                    title={symbol}
                                    onClick={() => {
                                        editor
                                            .chain()
                                            .focus()
                                            .insertContent(symbol)
                                            .run();
                                        close();
                                    }}
                                    className="flex size-8 cursor-pointer items-center justify-center rounded-md text-sm text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900"
                                >
                                    {symbol}
                                </button>
                            ))}
                        </div>
                    </PopoverPanel>
                </>
            )}
        </Popover>
    );
}
