import { Link } from '@inertiajs/react';
import clsx from 'clsx';
import type { ReactNode } from 'react';

import { index as settingsIndex } from '@/routes/cms/settings';
import { index as tablesIndex } from '@/routes/cms/tables';
import { index as ordersIndex } from '@/routes/orders';

import type { StaffCore } from '../composables/useStaffCore';
import type { StaffView } from '../types/common';
import { Icon } from './Icon';

import '../../../../../css/staff.css';

const NAV = [
    { view: 'tables', icon: 'tables', label: 'tables', href: tablesIndex() },
    { view: 'history', icon: 'history', label: 'history', href: ordersIndex() },
    {
        view: 'settings',
        icon: 'settings',
        label: 'settings',
        href: settingsIndex(),
    },
] as const;

interface StaffShellProps {
    app: StaffCore;
    view: StaffView;
    /** A dialog is open: the page behind it is inert. */
    modal?: boolean;
    children: ReactNode;
    /** Dialogs, rendered outside the inert page. */
    dialogs?: ReactNode;
}

/** The staff screens' frame: the Tables / Orders / Settings nav, the page, its dialogs and the toast. */
export function StaffShell({
    app,
    view,
    modal = false,
    children,
    dialogs,
}: StaffShellProps) {
    const { t } = app;

    return (
        <div className="staff-app" lang={app.lang}>
            <div className={clsx('shell', 'v-' + view)} inert={modal}>
                {view !== 'order' && (
                    <nav className="nav">
                        {NAV.map((item) => (
                            <Link
                                key={item.view}
                                as="button"
                                href={item.href}
                                className={clsx({ on: view === item.view })}
                                aria-current={
                                    view === item.view ? 'page' : undefined
                                }
                            >
                                <Icon n={item.icon} />
                                <span>{t(item.label)}</span>
                            </Link>
                        ))}
                    </nav>
                )}
                {children}
            </div>

            {dialogs}

            {app.toast && (
                <div className="toast" role="status">
                    <span>{app.toast.text}</span>
                    {app.toast.undo && (
                        <button type="button" onClick={app.undoToast}>
                            {t('undo')}
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
