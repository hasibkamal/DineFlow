import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Calendar, Mail, ShieldCheck } from 'lucide-react';
import React, { useMemo } from 'react';

import { Avatar, Badge } from '@/Core/Admin/components';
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

import type { Permission, UserWithRoles } from '../../types/user-roles/user';

interface Props {
    user: UserWithRoles;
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

const TYPE_COLORS: Record<string, ColorType> = {
    core: 'primary',
    company: 'info',
    customer: 'success',
    vendor: 'warning',
};

/** Cycles a fixed set of semantic colors across modules so each group's tags are visually distinct. */
const MODULE_COLORS: ColorType[] = [
    'primary',
    'info',
    'success',
    'warning',
    'secondary',
];

export default function AdminUserRolesShow({ user }: Props) {
    const editLink = `/admin/user-roles/${user.id}/edit`;
    const permissions = user.permissions ?? [];

    const groupedPermissions = useMemo(() => {
        const groups: Record<string, Permission[]> = {};

        for (const permission of permissions) {
            const group = permission.name.includes('.')
                ? permission.name.split('.')[0]
                : 'general';

            groups[group] ??= [];
            groups[group].push(permission);
        }

        return groups;
    }, [permissions]);

    return (
        <>
            <Head title={user.name} />

            <div className="transition-content w-full pb-10">
                {/* Action bar */}
                <div className="transition-content flex flex-wrap items-center justify-between gap-3 px-(--margin-x) pt-4">
                    <Button
                        variant="ghost"
                        onClick={() => router.visit('/admin/user-roles')}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to User Roles
                    </Button>
                    <div className="flex flex-wrap items-center gap-2">
                        <Link href={editLink}>
                            <Button
                                size="sm"
                                className="flex cursor-pointer items-center gap-1.5 bg-primary-600 text-white hover:bg-primary-700"
                            >
                                <ShieldCheck className="h-3.5 w-3.5" />
                                Assign Roles
                            </Button>
                        </Link>
                    </div>
                </div>

                <div className="transition-content space-y-5 px-(--margin-x) pt-5">
                    {/* User info card */}
                    <Card className="rounded-2xl shadow-sm">
                        <CardContent className="flex flex-wrap items-center justify-between gap-4 py-1">
                            <div className="flex items-center gap-4">
                                <Avatar
                                    size={14}
                                    classNames={{
                                        root: 'rounded-2xl border border-gray-200',
                                        display:
                                            'rounded-[inherit] text-lg font-semibold',
                                    }}
                                    src={null}
                                    initialColor="neutral"
                                    name={user.name ?? ''}
                                />
                                <div className="min-w-0">
                                    <h1 className="truncate text-xl leading-snug font-bold text-gray-900">
                                        {user.name}
                                    </h1>
                                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                        <span className="flex items-center gap-1 text-xs text-gray-500">
                                            <Mail className="h-3.5 w-3.5" />
                                            {user.email}
                                        </span>
                                        <Badge
                                            color={
                                                user.email_verified_at
                                                    ? 'success'
                                                    : 'neutral'
                                            }
                                            variant="outlined"
                                        >
                                            {user.email_verified_at
                                                ? 'Verified'
                                                : 'Unverified'}
                                        </Badge>
                                        <span className="flex items-center gap-1 text-xs text-gray-400">
                                            <Calendar className="h-3.5 w-3.5" />
                                            Joined {formatDate(user.created_at)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <Badge
                                color="primary"
                                className="shrink-0 rounded-full px-3 py-1 text-sm font-semibold"
                            >
                                {user.roles.length}{' '}
                                {user.roles.length === 1 ? 'Role' : 'Roles'}
                            </Badge>
                        </CardContent>
                    </Card>

                    {/* Roles */}
                    <Card className="rounded-2xl shadow-sm">
                        <CardHeader className="pb-4">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-base font-semibold">
                                    Roles
                                </CardTitle>
                                <Badge color="neutral" variant="outlined">
                                    {user.roles.length} total
                                </Badge>
                            </div>
                        </CardHeader>
                        <Separator />
                        <CardContent className="pt-5">
                            {user.roles.length === 0 ? (
                                <p className="text-sm text-gray-500">
                                    No roles assigned to this user.
                                </p>
                            ) : (
                                <div className="flex flex-wrap gap-2">
                                    {user.roles.map((role) => (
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

                    {/* Effective permissions (via assigned roles) */}
                    <Card className="rounded-2xl shadow-sm">
                        <CardHeader className="pb-4">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-base font-semibold">
                                    Permissions
                                </CardTitle>
                                <Badge color="neutral" variant="outlined">
                                    {permissions.length} total
                                </Badge>
                            </div>
                        </CardHeader>
                        <Separator />
                        <CardContent className="pt-5">
                            {permissions.length === 0 ? (
                                <p className="text-sm text-gray-500">
                                    This user has no effective permissions.
                                </p>
                            ) : (
                                <div className="columns-1 gap-6 sm:columns-2 xl:columns-3">
                                    {Object.entries(groupedPermissions).map(
                                        (
                                            [module, modulePermissions],
                                            index,
                                        ) => {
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
                                                            {
                                                                modulePermissions.length
                                                            }
                                                        </span>
                                                    </div>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {modulePermissions.map(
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
        </>
    );
}

AdminUserRolesShow.layout = (page: React.ReactNode): React.ReactNode => (
    <AdminLayout>{page}</AdminLayout>
);
