import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';

import cms from '@/routes/cms';

interface PageBreadcrumbProps {
    /** Name of the current page, shown after Home. */
    label: string;
}

export default function PageBreadcrumb({ label }: PageBreadcrumbProps) {
    return (
        <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs">
                <li>
                    <Link
                        href={cms.index()}
                        className="text-gray-500 transition-colors hover:text-primary"
                    >
                        Home
                    </Link>
                </li>
                <li aria-hidden="true">
                    <ChevronRight className="size-3.5 text-gray-400" />
                </li>
                <li aria-current="page" className="font-medium text-gray-900">
                    {label}
                </li>
            </ol>
        </nav>
    );
}
