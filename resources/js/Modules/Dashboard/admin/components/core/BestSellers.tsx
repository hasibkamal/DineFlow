import { yen } from '@/Modules/Order/admin/composables/orders/desk';
import { MenuDish } from '@/Modules/Product/admin/components/menu/MenuDish';

import type { SalesStats } from '../../types/dashboard';

/** The period's six best-selling items by amount. */
export function BestSellers({ best }: { best: SalesStats['best'] }) {
    return (
        <section className="card best">
            <h2>Best sellers</h2>
            {best.length ? (
                <ol>
                    {best.map((item) => (
                        <li key={`${item.product_id}-${item.price}`}>
                            <MenuDish
                                art={item.art}
                                names={[item.name, item.name_ja]}
                                className="dish"
                            />
                            <span>
                                {item.name}
                                <small>{item.quantity} sold</small>
                            </span>
                            <b>{yen(item.amount)}</b>
                        </li>
                    ))}
                </ol>
            ) : (
                <p className="none">No sales in this period</p>
            )}
        </section>
    );
}
