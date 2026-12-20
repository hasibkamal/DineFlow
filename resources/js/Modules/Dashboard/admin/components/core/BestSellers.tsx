import { yen } from '@/Modules/Product/admin/components/menu/format';
import { MenuDish } from '@/Modules/Product/admin/components/menu/MenuDish';
import type { SalesStats } from '../../types/dashboard';
import { Card } from './Card';

/** Today's six best-selling items by amount. */
export function BestSellers({ best }: { best: SalesStats['best'] }) {
    return (
        <Card title="Best sellers" className="lg:col-span-5">
            {best.length === 0 ? (
                <p className="text-[#58636F]">No sales yet today.</p>
            ) : (
                <ol className="divide-y divide-[#DADFE5]">
                    {best.map((item) => (
                        <li
                            key={item.name}
                            className="flex items-center gap-3 py-2"
                        >
                            <MenuDish
                                art={item.art}
                                names={[item.name, item.name_ja]}
                                className="size-10 shrink-0 rounded-full"
                            />
                            <span className="flex-1 leading-tight">
                                <b className="font-semibold">{item.name}</b>
                                <small className="block text-[13px] text-[#58636F]">
                                    {item.quantity} sold
                                </small>
                            </span>
                            <b className="font-bold tabular-nums">
                                {yen(item.amount)}
                            </b>
                        </li>
                    ))}
                </ol>
            )}
        </Card>
    );
}
