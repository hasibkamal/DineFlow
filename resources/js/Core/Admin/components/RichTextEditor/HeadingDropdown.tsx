import {
    Listbox,
    ListboxButton,
    ListboxOption,
    ListboxOptions,
} from '@headlessui/react';
import { useEditorState } from '@tiptap/react';
import type { Editor } from '@tiptap/react';
import clsx from 'clsx';
import { Check, ChevronDown } from 'lucide-react';

interface HeadingOption {
    value: 'paragraph' | 1 | 2 | 3 | 4 | 5 | 6;
    label: string;
}

const HEADING_OPTIONS: HeadingOption[] = [
    { value: 'paragraph', label: 'Paragraph' },
    { value: 1, label: 'Heading 1' },
    { value: 2, label: 'Heading 2' },
    { value: 3, label: 'Heading 3' },
    { value: 4, label: 'Heading 4' },
    { value: 5, label: 'Heading 5' },
    { value: 6, label: 'Heading 6' },
];

interface HeadingDropdownProps {
    editor: Editor;
    disabled?: boolean;
}

/**
 * Block-type picker (Paragraph, H1–H6) driving the editor's current
 * selection. Reads the active level through `useEditorState` so this
 * component re-renders on every transaction, not just whenever its parent
 * happens to.
 */
export function HeadingDropdown({ editor, disabled }: HeadingDropdownProps) {
    const activeLevel = useEditorState({
        editor,
        selector: ({ editor: currentEditor }): HeadingOption['value'] => {
            if (!currentEditor) {
                return 'paragraph';
            }

            const level = HEADING_OPTIONS.find(
                (option) =>
                    option.value !== 'paragraph' &&
                    currentEditor.isActive('heading', {
                        level: option.value,
                    }),
            )?.value;

            return level ?? 'paragraph';
        },
    });

    const active =
        HEADING_OPTIONS.find((option) => option.value === activeLevel) ??
        HEADING_OPTIONS[0];

    const handleChange = (option: HeadingOption) => {
        if (option.value === 'paragraph') {
            editor.chain().focus().setParagraph().run();

            return;
        }

        editor.chain().focus().toggleHeading({ level: option.value }).run();
    };

    return (
        <Listbox value={active} onChange={handleChange} disabled={disabled}>
            <div className="relative">
                <ListboxButton
                    className={clsx(
                        'flex h-8 w-32 shrink-0 cursor-pointer items-center justify-between gap-1.5 rounded-md border border-gray-300 bg-white px-2.5 text-xs font-medium text-gray-700 transition-colors',
                        'hover:border-gray-400',
                        'focus:border-primary-600 focus:outline-none',
                        'disabled:pointer-events-none disabled:opacity-40',
                    )}
                >
                    <span className="truncate">{active.label}</span>
                    <ChevronDown className="size-3.5 shrink-0 text-gray-400" />
                </ListboxButton>

                <ListboxOptions
                    anchor={{ to: 'bottom start', gap: 6 }}
                    className="z-100 w-40 overflow-auto rounded-lg border border-gray-300 bg-white py-1 shadow-lg shadow-gray-200/50 outline-none"
                >
                    {HEADING_OPTIONS.map((option) => (
                        <ListboxOption
                            key={option.value}
                            value={option}
                            className={({ focus, selected }) =>
                                clsx(
                                    'relative cursor-pointer py-1.5 pr-8 pl-3 text-sm transition-colors outline-none select-none',
                                    focus && !selected && 'bg-gray-100',
                                    selected
                                        ? 'bg-primary-600 text-white'
                                        : 'text-gray-800',
                                )
                            }
                        >
                            {({ selected }) => (
                                <>
                                    <span
                                        className={clsx(
                                            option.value !== 'paragraph' &&
                                                'font-semibold',
                                        )}
                                    >
                                        {option.label}
                                    </span>
                                    {selected && (
                                        <span className="absolute inset-y-0 right-0 flex items-center pr-2.5">
                                            <Check className="size-4" />
                                        </span>
                                    )}
                                </>
                            )}
                        </ListboxOption>
                    ))}
                </ListboxOptions>
            </div>
        </Listbox>
    );
}
