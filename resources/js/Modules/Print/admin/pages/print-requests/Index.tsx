import { Head, router, usePoll } from '@inertiajs/react';
import clsx from 'clsx';
import type React from 'react';

import { NavIcon } from '@/Core/Admin/components/Sidebar/NavIcon';
import AdminLayout from '@/Core/Layouts/AdminLayout';

import { useNow } from '@/Modules/Order/admin/components/orders/DeskGrid';
import {
    OrderDesk,
    useOrderDesk,
} from '@/Modules/Order/admin/components/orders/OrderDesk';
import {
    age,
    ago,
    lineQty,
    orderNo,
    roundsOf,
    staffName,
    tableName,
} from '@/Modules/Order/admin/composables/orders/desk';
import type {
    Option,
    Order,
    OrderItem,
} from '@/Modules/Order/admin/types/orders/order';
import printRequests from '@/routes/admin/print-requests';

import type { PrintJob } from '../../types/print-job';

interface Props {
    jobs: PrintJob[];
    recent: PrintJob[];
    orders: Order[];
    cancelReasons: Option[];
}

/** A ticket with the order it belongs to and the lines it prints. */
interface Ticket {
    job: PrintJob;
    order: Order;
    items: OrderItem[];
    /** Which round of the order a kitchen ticket is for, counting from 0. */
    round: number;
    staff: string;
}

/** How often the list refreshes, so new rounds from the staff screens show up. */
const REFRESH_MS = 10_000;

const ticketOf = (job: PrintJob, orders: Map<number, Order>): Ticket | null => {
    const order = orders.get(job.order_id);

    if (!order) {
        return null;
    }

    const groups = roundsOf(order);
    const round = groups.findIndex((group) => group.round?.id === job.round_id);
    const group = job.kind === 'kitchen' && round >= 0 ? groups[round] : null;

    return {
        job,
        order,
        items: group ? group.items : (order.items ?? []),
        round: Math.max(0, round),
        staff: group?.round?.staff ?? staffName(order),
    };
};

/** "New order", "Extra order, round 2", or the kind of ticket. */
const headline = (ticket: Ticket): string => {
    if (ticket.job.kind !== 'kitchen') {
        return ticket.job.kind_label;
    }

    return ticket.round > 0
        ? `Extra order, round ${ticket.round + 1}`
        : 'New order';
};

/** Every kitchen ticket's items added up per dish, most first. */
const totalToCook = (tickets: Ticket[]) => {
    const dishes = new Map<string, { name: string; qty: number }>();

    for (const ticket of tickets) {
        if (ticket.job.kind !== 'kitchen') {
            continue;
        }

        for (const item of ticket.items) {
            const name = item.product_name ?? 'Item';
            const key = String(item.product_id ?? name);
            const dish = dishes.get(key) ?? { name, qty: 0 };
            dish.qty += lineQty(item);
            dishes.set(key, dish);
        }
    }

    return [...dishes.values()].sort((a, b) => b.qty - a.qty);
};

const post = (url: string) =>
    router.post(url, {}, { preserveScroll: true, preserveState: true });

/**
 * Print requests: every ticket still waiting for the printer, oldest first, with the dishes
 * to cook added up beside them and the tickets marked done today below.
 */
export default function AdminPrintRequestsIndex({
    jobs,
    recent,
    orders,
    cancelReasons,
}: Props) {
    const now = useNow();
    const desk = useOrderDesk(orders);
    const byId = new Map(orders.map((order) => [order.id, order]));
    const tickets = jobs
        .map((job) => ticketOf(job, byId))
        .filter((ticket): ticket is Ticket => ticket !== null);
    const done = recent
        .map((job) => ticketOf(job, byId))
        .filter((ticket): ticket is Ticket => ticket !== null);
    const dishes = totalToCook(tickets);

    usePoll(REFRESH_MS, {
        only: ['jobs', 'recent', 'orders', 'adminCounts'],
    });

    return (
        <>
            <Head title="Print requests" />
            <div className="od kit transition-content mt-4 px-(--margin-x) pb-8 sm:mt-5 lg:mt-6">
                {tickets.length > 0 ? (
                    <div className="kwrap">
                        <div className="kgrid">
                            {tickets.map((ticket) => {
                                const minutes =
                                    now === null
                                        ? 0
                                        : age(ticket.job.created_at, now);

                                return (
                                    <article
                                        key={ticket.job.id}
                                        className={clsx(
                                            'kt',
                                            minutes >= 20 && 'late',
                                            minutes >= 10 &&
                                                minutes < 20 &&
                                                'mid',
                                        )}
                                    >
                                        <header>
                                            <b>
                                                {tableName(
                                                    ticket.order.table_number,
                                                )}
                                            </b>
                                            <span>
                                                <NavIcon
                                                    name="pending"
                                                    className="ic"
                                                />
                                                {now === null
                                                    ? ''
                                                    : ago(
                                                          ticket.job.created_at,
                                                          now,
                                                      )}
                                            </span>
                                        </header>
                                        <p>
                                            {headline(ticket)} · {ticket.staff}
                                            <br />
                                            <small>
                                                {orderNo(ticket.order)}
                                            </small>
                                            {ticket.job.status === 'failed' ? (
                                                <small className="flag">
                                                    The printer did not respond
                                                </small>
                                            ) : null}
                                            {ticket.job.status === 'queued' ? (
                                                <small className="wait">
                                                    Sending to the printer
                                                </small>
                                            ) : null}
                                        </p>
                                        <ul>
                                            {ticket.items.map((item) => (
                                                <li key={item.id}>
                                                    <b>{lineQty(item)}</b>
                                                    <span>
                                                        {item.product_name ??
                                                            'Item'}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                        <footer>
                                            <button
                                                type="button"
                                                className="btn main"
                                                disabled={
                                                    ticket.job.status ===
                                                    'queued'
                                                }
                                                onClick={() =>
                                                    post(
                                                        printRequests.print.url(
                                                            ticket.job.id,
                                                        ),
                                                    )
                                                }
                                            >
                                                <NavIcon
                                                    name="printer"
                                                    className="ic"
                                                />
                                                Print
                                            </button>
                                            <button
                                                type="button"
                                                className="btn line"
                                                onClick={() =>
                                                    post(
                                                        printRequests.done.url(
                                                            ticket.job.id,
                                                        ),
                                                    )
                                                }
                                            >
                                                Done
                                            </button>
                                            <button
                                                type="button"
                                                className="iconbtn"
                                                aria-label="View order"
                                                onClick={() =>
                                                    desk.actions.open(
                                                        ticket.order,
                                                    )
                                                }
                                            >
                                                <NavIcon
                                                    name="eye"
                                                    className="ic"
                                                />
                                            </button>
                                        </footer>
                                    </article>
                                );
                            })}
                        </div>
                        {dishes.length > 0 ? (
                            <aside className="card allday">
                                <h2>Total to cook</h2>
                                <ul>
                                    {dishes.map((dish) => (
                                        <li key={dish.name}>
                                            <b>{dish.qty}</b>
                                            {dish.name}
                                        </li>
                                    ))}
                                </ul>
                            </aside>
                        ) : null}
                    </div>
                ) : (
                    <div className="card none">
                        <b>Nothing waiting to print</b>
                        <span>
                            Each new round from the staff screens shows up here
                            until it is printed
                        </span>
                    </div>
                )}

                {done.length > 0 ? (
                    <section className="card rec">
                        <h2>Just marked as done</h2>
                        <ul>
                            {done.map((ticket) => (
                                <li key={ticket.job.id}>
                                    <span>
                                        {tableName(ticket.order.table_number)}
                                        <small>{orderNo(ticket.order)}</small>
                                    </span>
                                    <button
                                        type="button"
                                        className="btn line sm"
                                        onClick={() =>
                                            post(
                                                printRequests.print.url(
                                                    ticket.job.id,
                                                ),
                                            )
                                        }
                                    >
                                        <NavIcon
                                            name="printer"
                                            className="ic"
                                        />
                                        Print again
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>
                ) : null}
            </div>

            <OrderDesk desk={desk} reasons={cancelReasons} />
        </>
    );
}

AdminPrintRequestsIndex.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
