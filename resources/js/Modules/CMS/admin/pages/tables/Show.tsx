import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Calendar, Clock, Edit, Hash } from 'lucide-react';
import React from 'react';

import AdminLayout from '@/Core/Layouts/AdminLayout';
import { Badge } from '@/Core/Shared/components/badge';
import { Button } from '@/Core/Shared/components/button';
import { Card, CardContent } from '@/Core/Shared/components/card';
import { Separator } from '@/Core/Shared/components/separator';
import type {
    DiningTable,
    DiningTableStatus,
} from '@/Modules/CMS/admin/types/tables/table';

interface AdminTablesShowProps {
    table: DiningTable;
}

function formatDate(v: string | null | undefined): string {
    if (!v) {
        return '—';
    }

    const d = new Date(v);

    return isNaN(d.getTime())
        ? '—'
        : d.toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
          });
}

const STATUS_CFG: Record<
    DiningTableStatus,
    { badge: string; dot: string; label: string }
> = {
    active: {
        badge: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        dot: 'bg-emerald-500',
        label: 'Active',
    },
    inactive: {
        badge: 'bg-gray-100 text-gray-600 border-gray-200',
        dot: 'bg-gray-400',
        label: 'Inactive',
    },
};

/** Icon tile + label + value, used in the hero stats row. */
function Stat({
    icon: Icon,
    iconCls,
    label,
    value,
}: {
    icon: React.ElementType;
    iconCls: string;
    label: string;
    value: React.ReactNode;
}) {
    return (
        <div className="flex items-center gap-3.5">
            <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconCls}`}
            >
                <Icon className="h-4 w-4" />
            </div>
            <div>
                <p className="text-xs text-gray-400">{label}</p>
                <p className="text-sm font-semibold text-gray-900">{value}</p>
            </div>
        </div>
    );
}

export default function AdminTablesShow({ table }: AdminTablesShowProps) {
    const sCfg = STATUS_CFG[table.status ?? 'inactive'];

    return (
        <>
            <Head title={`Table ${table.number}`} />

            <div className="transition-content w-full pb-10">
                <div className="transition-content flex flex-wrap items-center justify-between gap-3 px-(--margin-x) pt-4">
                    <Button
                        variant="ghost"
                        onClick={() => router.visit('/admin/cms/tables')}
                        className="flex cursor-pointer items-center gap-2 text-gray-600 hover:text-gray-900"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Tables
                    </Button>

                    <Link href={`/admin/cms/tables/${table.id}/edit`}>
                        <Button
                            size="sm"
                            className="flex cursor-pointer items-center gap-1.5"
                        >
                            <Edit className="h-3.5 w-3.5" />
                            Edit Table
                        </Button>
                    </Link>
                </div>

                <div className="transition-content space-y-6 px-(--margin-x) pt-5">
                    <Card className="rounded-2xl shadow-sm">
                        <CardContent className="p-7">
                            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                                <div className="flex size-28 shrink-0 items-center justify-center rounded-2xl bg-gray-100 text-3xl font-semibold text-gray-600">
                                    {table.number}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <h2 className="text-xl leading-tight font-bold text-gray-900">
                                        Table {table.number}
                                    </h2>

                                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${sCfg.badge}`}
                                        >
                                            <span
                                                className={`h-1.5 w-1.5 rounded-full ${sCfg.dot}`}
                                            />
                                            {sCfg.label}
                                        </span>
                                        {Boolean(table.is_archive) && (
                                            <Badge variant="destructive">
                                                Archived
                                            </Badge>
                                        )}
                                    </div>

                                    <Separator className="my-6" />

                                    <div className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
                                        <Stat
                                            icon={Hash}
                                            iconCls="bg-purple-50 text-purple-500"
                                            label="Number"
                                            value={table.number}
                                        />
                                        <Stat
                                            icon={Calendar}
                                            iconCls="bg-gray-100 text-gray-500"
                                            label="Created"
                                            value={formatDate(table.created_at)}
                                        />
                                        <Stat
                                            icon={Clock}
                                            iconCls="bg-blue-50 text-blue-500"
                                            label="Updated"
                                            value={formatDate(table.updated_at)}
                                        />
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

AdminTablesShow.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
