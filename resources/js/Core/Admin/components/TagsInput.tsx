import {
    Combobox,
    ComboboxButton,
    ComboboxInput,
    ComboboxOption,
    ComboboxOptions,
    Label,
    Transition,
} from '@headlessui/react';
import { ChevronDownIcon, XMarkIcon } from '@heroicons/react/20/solid';
import clsx from 'clsx';
import type {
    ChangeEvent,
    KeyboardEvent,
    MouseEvent,
    PointerEvent,
    ReactNode,
} from 'react';
import { Fragment, useState } from 'react';

import { Input } from './Input';
import { InputErrorMsg } from './InputErrorMsg';
import { Tag } from './Tag';

interface TagItem {
    id: string;
    value: string;
}

export interface TagsInputProps {
    value: string[];
    onChange: (value: string[]) => void;
    label?: ReactNode;
    placeholder?: string;
    error?: boolean | ReactNode;
}

/**
 * Free-text tag/chip input — type a value and press Enter (or pick the
 * suggested "Value: …" option) to add it as a tag; Backspace on an empty
 * input removes the last tag.
 */
export function TagsInput({
    value,
    onChange,
    label,
    placeholder,
    error,
}: TagsInputProps) {
    const [query, setQuery] = useState('');

    const items: TagItem[] = value.map((item) => ({ id: item, value: item }));

    const onChangeList = (list: TagItem[]) => {
        const last = list[list.length - 1];

        if (!last || last.value !== '') {
            onChange(list.map((item) => item.value));
            setQuery('');
        }
    };

    return (
        <Combobox
            onChange={onChangeList}
            value={items}
            multiple
            as="div"
            className="flex flex-col"
        >
            {({ open, value: selectedValue }) => (
                <>
                    {label && (
                        <Label className="text-sm text-gray-800">{label}</Label>
                    )}

                    <div className="relative mt-1.5">
                        <div>
                            <ComboboxButton
                                as="div"
                                className={clsx(
                                    'relative w-full cursor-default overflow-hidden rounded-lg border px-3 py-2 text-start transition-colors outline-none ltr:pr-9 rtl:pl-9',
                                    error
                                        ? 'border-error'
                                        : 'border-gray-300 focus-within:border-primary-600 hover:border-gray-400',
                                )}
                            >
                                <ul className="flex flex-wrap items-center gap-1.5">
                                    {selectedValue.length > 0 &&
                                        selectedValue.map((item: TagItem) => (
                                            <li key={item.id}>
                                                <Tag
                                                    component="button"
                                                    type="button"
                                                    className="inline-flex items-center gap-1"
                                                    onPointerDown={(
                                                        event: PointerEvent,
                                                    ) =>
                                                        event.stopPropagation()
                                                    }
                                                    onMouseDown={(
                                                        event: MouseEvent,
                                                    ) =>
                                                        event.stopPropagation()
                                                    }
                                                    onClick={(
                                                        event: MouseEvent,
                                                    ) => {
                                                        event.stopPropagation();
                                                        onChange(
                                                            value.filter(
                                                                (tag) =>
                                                                    tag !==
                                                                    item.value,
                                                            ),
                                                        );
                                                    }}
                                                >
                                                    {item.value}
                                                    <XMarkIcon className="size-3.5" />
                                                </Tag>
                                            </li>
                                        ))}

                                    <ComboboxInput
                                        as={Input}
                                        unstyled
                                        classNames={{
                                            root: 'min-w-24 flex-1',
                                        }}
                                        displayValue={(item: TagItem) =>
                                            item.value
                                        }
                                        placeholder={
                                            selectedValue.length === 0
                                                ? placeholder
                                                : undefined
                                        }
                                        autoComplete="off"
                                        onKeyDown={(
                                            event: KeyboardEvent<HTMLInputElement>,
                                        ) => {
                                            if (
                                                value.length > 0 &&
                                                event.key === 'Backspace' &&
                                                (
                                                    event.target as HTMLInputElement
                                                ).value === ''
                                            ) {
                                                onChange(value.slice(0, -1));
                                            }
                                        }}
                                        onChange={(
                                            event: ChangeEvent<HTMLInputElement>,
                                        ) => {
                                            setQuery(event.target.value.trim());
                                        }}
                                        value={query}
                                    />
                                </ul>
                                <div className="absolute inset-y-0 flex cursor-pointer items-center ltr:right-0 ltr:pr-2 rtl:left-0 rtl:pl-2">
                                    <ChevronDownIcon
                                        className={clsx(
                                            'size-5 text-gray-400 transition-transform',
                                            open && 'rotate-180',
                                        )}
                                        aria-hidden="true"
                                    />
                                </div>
                            </ComboboxButton>
                            <InputErrorMsg
                                when={!!error && typeof error !== 'boolean'}
                            >
                                {error}
                            </InputErrorMsg>
                        </div>

                        <Transition
                            as={Fragment}
                            enter="transition ease-out"
                            enterFrom="opacity-0 translate-y-2"
                            enterTo="opacity-100 translate-y-0"
                            leave="transition ease-in"
                            leaveFrom="opacity-100 translate-y-0"
                            leaveTo="opacity-0 translate-y-2"
                        >
                            <ComboboxOptions className="absolute z-10 max-h-60 w-full overflow-x-hidden overflow-y-auto rounded-lg border border-gray-200 bg-white py-1 shadow-lg shadow-gray-200/50 outline-none">
                                <ComboboxOption
                                    className={({ focus, selected }) =>
                                        clsx(
                                            'relative cursor-pointer px-4 py-2 text-sm transition-colors outline-none select-none',
                                            focus && !selected && 'bg-gray-100',
                                            selected
                                                ? 'bg-primary-600 text-white'
                                                : 'text-gray-800',
                                        )
                                    }
                                    value={{ id: query, value: query }}
                                >
                                    <span className="block truncate">
                                        Value: {query}
                                    </span>
                                </ComboboxOption>
                            </ComboboxOptions>
                        </Transition>
                    </div>
                </>
            )}
        </Combobox>
    );
}
