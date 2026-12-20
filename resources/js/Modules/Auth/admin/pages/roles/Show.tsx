import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Calendar, Pencil, ShieldCheck, Trash2 } from 'lucide-react';
import React, { useMemo, useState } from 'react';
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

import type { Permission, Role } from '../../types/roles/role';

interface Props {
    role: Role;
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

/** Strips the "module." prefix off a permission name (e.g. "product.view" -> "view") since the module is already the group header. */
function actionLabel(name: string): string {
    return name.includes('.') ? name.slice(name.indexOf('.') + 1) : name;
}

/** Cycles a fixed set of semantic colors across modules so each group's tags are visually distinct. */
const MODULE_COLORS: ColorType[] = [
    'primary',
    'info',
    'success',
    'warning',
    'secondary',
];

export default function AdminRolesShow({ role }: Props) {
    const editLink = `/admin/roles/${role.id}/edit`;
    const permissionsCount = role.permissions_count ?? role.permissions.length;

    const groupedPermissions = useMemo(() => {
        const groups: Record<string, Permission[]> = {};

        for (const permission of role.permissions) {
            const group = permission.name.includes('.')
                ? permission.name.split('.')[0]
                : 'general';

            groups[group] ??= [];
            groups[group].push(permission);
        }

        return groups;
    }, [role.permissions]);

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deleteLoading, setDeleteLoading] = useState(false);

    const handleDeleteConfirm = () => {
        setDeleteLoading(true);
        router.delete(`/admin/roles/${role.id}`, {
            onSuccess: () => toast.success('Role deleted'),
            onError: (errors) => {
                toast.error(errors.role ?? 'Failed to delete role');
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
            <Head title={role.name} />

            <div className="transition-content w-full pb-10">
                {/* Action bar */}
                <div className="transition-content flex flex-wrap items-center justify-between gap-3 px-(--margin-x) pt-4">
                    <Button
                        variant="ghost"
                        onClick={() => router.visit('/admin/roles')}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Roles
                    </Button>
                    <div className="flex flex-wrap items-center gap-2">
                        <Link href={editLink}>
                            <Button
                                size="sm"
                                className="flex cursor-pointer items-center gap-1.5 bg-primary-600 text-white hover:bg-primary-700"
                            >
                                <Pencil className="h-3.5 w-3.5" />
                                Edit Role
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
                    {/* Role info card */}
                    <Card className="rounded-2xl shadow-sm">
                        <CardContent className="flex flex-wrap items-center justify-between gap-4 py-1">
                            <div className="flex items-center gap-4">
                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-electric-50 to-electric-100">
                                    <ShieldCheck className="h-6 w-6 text-electric-400" />
                                </div>
                                <div className="min-w-0">
                                    <h1 className="truncate text-xl leading-snug font-bold text-gray-900">
                                        {role.name}
                                    </h1>
                                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                        <Badge
                                            color="warning"
                                            variant="outlined"
                                            className="capitalize"
                                        >
                                            {role.type}
                                        </Badge>
                                        <Badge
                                            color="neutral"
                                            variant="outlined"
                                        >
                                            {role.guard_name}
                                        </Badge>
                                        <span className="flex items-center gap-1 text-xs text-gray-400">
                                            <Calendar className="h-3.5 w-3.5" />
                                            Created{' '}
                                            {formatDate(role.created_at)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <Badge
                                color="primary"
                                className="shrink-0 rounded-full px-3 py-1 text-sm font-semibold"
                            >
                                {permissionsCount}{' '}
                                {permissionsCount === 1
                                    ? 'Permission'
                                    : 'Permissions'}
                            </Badge>
                        </CardContent>
                    </Card>

                    {/* Permissions */}
                    <Card className="rounded-2xl shadow-sm">
                        <CardHeader className="pb-4">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-base font-semibold">
                                    Permissions
                                </CardTitle>
                                <Badge color="neutral" variant="outlined">
                                    {permissionsCount} total
                                </Badge>
                            </div>
                        </CardHeader>
                        <Separator />
                        <CardContent className="pt-5">
                            {role.permissions.length === 0 ? (
                                <p className="text-sm text-gray-500">
                                    No permissions assigned to this role.
                                </p>
                            ) : (
                                <div className="columns-1 gap-6 sm:columns-2 xl:columns-3">
                                    {Object.entries(groupedPermissions).map(
                                        ([module, permissions], index) => {
                                            const color =
                                                MODULE_COLORS[
                                                    index % MODULE_COLORS.length
                                                ];

                                            return (
                                                <div
                                                    key={module}
                                                    className="mb-5 break-inside-avoid space-y-2"
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <h3 className="text-xs font-semibold tracking-widest text-gray-400 uppercase">
                                                            {module}
                                                        </h3>
                                                        <span className="text-xs text-gray-300">
                                                            {permissions.length}
                                                        </span>
                                                    </div>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {permissions.map(
                                                            (permission) => (
                                                                <Badge
                                                                    key={
                                                                        permission.id
                                                                    }
                                                                    color={
                                                                        color
                                                                    }
                                                                    variant="outlined"
                                                                    title={
                                                                        permission.name
                                                                    }
                                                                >
                                                                    {actionLabel(
                                                                        permission.name,
                                                                    )}
                                                                </Badge>
                                                            ),
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        },
                                    )}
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
                        title: 'Delete Role',
                        description: `Are you sure you want to delete "${role.name}"? This action cannot be undone.`,
                    },
                }}
            />
        </>
    );
}

AdminRolesShow.layout = (page: React.ReactNode): React.ReactNode => (
    <AdminLayout>{page}</AdminLayout>
);
