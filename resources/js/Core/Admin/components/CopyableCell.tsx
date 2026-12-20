import { DocumentDuplicateIcon } from '@heroicons/react/20/solid';
import type { Getter, Table } from '@tanstack/react-table';
import { useState } from 'react';

import { ensureString } from '@/Core/Admin/utils/misc';
import { useClipboard } from '@/Core/Shared/composables/useClipboard';
import { Button } from './Button';
import { Highlight } from './Highlight';

export function CopyableCell({
    getValue,
    table,
    highlight = false,
}: {
    getValue: Getter<any>;
    table: Table<any>;
    highlight?: boolean;
}) {
    const val = getValue();
    const [, copy] = useClipboard();
    const [copied, setCopied] = useState(false);
    const query = ensureString(table.getState()?.globalFilter);

    const handleCopy = async () => {
        const ok = await copy(String(val ?? ''));

        if (ok) {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="flex space-x-1">
            <span>
                {highlight ? <Highlight query={query}>{val}</Highlight> : val}
            </span>

            <Button
                data-tooltip
                data-tooltip-content={copied ? 'Copied' : 'Copy'}
                onClick={handleCopy}
                isIcon
                variant="flat"
                className="size-5 rounded-full opacity-0 group-hover/td:opacity-100"
                aria-label="Copy Button"
            >
                <DocumentDuplicateIcon className="size-3.5" />
            </Button>
        </div>
    );
}
