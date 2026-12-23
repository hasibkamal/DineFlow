import { usePage } from '@inertiajs/react';
import { useState } from 'react';

import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';

/** The centred sign in card from the admin design, with the restaurant logo on top. */
export function AuthCard({ children }: { children: React.ReactNode }) {
    const site = usePage<{
        configuration?: {
            configuration: {
                logo: string | null;
                restaurant_name: string | null;
            };
        };
    }>().props.configuration?.configuration;

    return (
        <main className="momo-admin od login">
            <section className="login-side">
                {site?.logo ? (
                    <img
                        src={`/storage/${site.logo}`}
                        alt={site.restaurant_name ?? ''}
                    />
                ) : null}
                {children}
            </section>
        </main>
    );
}

/** A password input with a button that shows or hides what was typed. */
export function PasswordField({
    id = 'password',
    name = 'password',
    autoComplete,
    autoFocus = false,
}: {
    id?: string;
    name?: string;
    autoComplete: string;
    autoFocus?: boolean;
}) {
    const [shown, setShown] = useState(false);

    return (
        <div className="pw">
            <input
                id={id}
                type={shown ? 'text' : 'password'}
                name={name}
                required
                autoFocus={autoFocus}
                autoComplete={autoComplete}
            />
            <button
                type="button"
                className="iconbtn"
                aria-label={shown ? 'Hide password' : 'Show password'}
                onClick={() => setShown(!shown)}
            >
                <NavIcon name={shown ? 'eyeoff' : 'eye'} className="ic" />
            </button>
        </div>
    );
}
