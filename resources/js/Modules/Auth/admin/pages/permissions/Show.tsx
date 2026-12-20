import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Calendar, KeyRound, Pencil, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';

import { Badge, ConfirmModal } from '@/Core/Admin/components';
import type { ColorType } from '@/Core/Admin/utils/colors';
import AdminLayout from '@/Core/Layouts/AdminLayout';
import { Button } from '@/Core/Shared/components/button';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from '@/Core/Shared/components/card';
import { Separator } from '@/Core/Shared/components/separator';

import type { Permission } from '../../types/permissions/permission';

interface Props {
    permission: Permission;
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

const TYPE_COLORS: Record<string, ColorType> = {
    core: 'primary',
    company: 'info',
    customer: 'success',
    vendor: 'warning',
};

export default function AdminPermissionsShow({ permission }: Props) {
    const editLink = `/admin/permissions/${permission.id}/edit`;
    const roles = permission.roles ?? [];
    const rolesCount = permission.roles_count ?? roles.length;

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deleteLoading, setDeleteLoading] = useState(false);

    const handleDeleteConfirm = () => {
        setDeleteLoading(true);
        router.delete(`/admin/permissions/${permission.id}`, {
            onSuccess: () => toast.success('Permission deleted'),
            onError: (errors) => {
                toast.error(errors.permission ?? 'Failed to delete permission');
                setDeleteLoading(false);
                setDeleteModalOpen(false);
            },
            onFinish: () => {
                setDeleteLoading(false);
                setDeleteModalOpen(false);
            },
        });
    };

    return (
        <>
            <Head title={permission.name} />

            <div className="transition-content w-full pb-10">
                {/* Action bar */}
                <div className="transition-content flex flex-wrap items-center justify-between gap-3 px-(--margin-x) pt-4">
                    <Button
                        variant="ghost"
                        onClick={() => router.visit('/admin/permissions')}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Permissions
                    </Button>
                    <div className="flex flex-wrap items-center gap-2">
                        <Link href={editLink}>
                            <Button
                                size="sm"
                                className="flex cursor-pointer items-center gap-1.5 bg-primary-600 text-white hover:bg-primary-700"
                            >
                                <Pencil className="h-3.5 w-3.5" />
                                Edit Permission
                            </Button>
                        </Link>
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => setDeleteModalOpen(true)}
                            className="flex items-center gap-1.5"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                        </Button>
                    </div>
                </div>

                <div className="transition-content space-y-5 px-(--margin-x) pt-5">
                    {/* Permission info card */}
                    <Card className="rounded-2xl shadow-sm">
                        <CardContent className="flex flex-wrap items-center justify-between gap-4 py-1">
                            <div className="flex items-center gap-4">
                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-electric-50 to-electric-100">
                                    <KeyRound className="h-6 w-6 text-electric-400" />
                                </div>
                                <div className="min-w-0">
                                    <h1 className="truncate text-xl leading-snug font-bold text-gray-900">
                                        {permission.name}
                                    </h1>
                                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                        <Badge
                                            color="warning"
                                            variant="outlined"
                                            className="capitalize"
                                        >
                                            {permission.module}
                                        </Badge>
                                        <Badge
                                            color="neutral"
                                            variant="outlined"
                                        >
                                            {permission.guard_name}
                                        </Badge>
                                        <span className="flex items-center gap-1 text-xs text-gray-400">
                                            <Calendar className="h-3.5 w-3.5" />
                                            Created{' '}
                                            {formatDate(permission.created_at)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <Badge
                                color="primary"
                                className="shrink-0 rounded-full px-3 py-1 text-sm font-semibold"
                            >
                                {rolesCount}{' '}
                                {rolesCount === 1 ? 'Role' : 'Roles'}
                            </Badge>
                        </CardContent>
                    </Card>

                    {/* Assigned roles */}
                    <Card className="rounded-2xl shadow-sm">
                        <CardHeader className="pb-4">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-base font-semibold">
                                    Assigned Roles
                                </CardTitle>
                                <Badge color="neutral" variant="outlined">
                                    {rolesCount} total
                                </Badge>
                            </div>
                        </CardHeader>
                        <Separator />
                        <CardContent className="pt-5">
                            {roles.length === 0 ? (
                                <p className="text-sm text-gray-500">
                                    This permission is not assigned to any
                                    roles.
                                </p>
                            ) : (
                                <div className="flex flex-wrap gap-2">
                                    {roles.map((role) => (
                                        <Link
                                            key={role.id}
                                            href={`/admin/roles/${role.id}`}
                                        >
                                            <Badge
                                                color={
                                                    TYPE_COLORS[role.type] ??
                                                    'neutral'
                                                }
                                                variant="outlined"
                                                className="cursor-pointer hover:opacity-80"
                                            >
                                                {role.name}
                                            </Badge>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>

            <ConfirmModal
                show={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onOk={handleDeleteConfirm}
                confirmLoading={deleteLoading}
                messages={{
                    pending: {
                        title: 'Delete Permission',
                        description: `Are you sure you want to delete "${permission.name}"? This action cannot be undone.`,
                    },
                }}
            />
        </>
    );
}

AdminPermissionsShow.layout = (page: React.ReactNode): React.ReactNode => (
    <AdminLayout>{page}</AdminLayout>
);
