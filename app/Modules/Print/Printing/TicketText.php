<?php

namespace App\Modules\Print\Printing;

use App\Modules\CMS\Models\Configuration;
use App\Modules\Order\Models\OrderItem;
use App\Modules\Order\Services\OrderService;
use App\Modules\Print\Enums\PrintKind;
use App\Modules\Print\Models\PrintJob;
use Illuminate\Support\Collection;

/**
 * A print job's ticket as plain monospaced text, sized to the paper width in Settings
 * (32 characters on 58 mm paper, 48 on 80 mm).
 */
class TicketText
{
    public function render(PrintJob $printJob): string
    {
        $printJob->loadMissing(['order.user:id,name', 'order.items.product:id,name', 'round.items.product:id,name']);

        $width = (int) (Configuration::query()->value('paper_width') ?? 80) === 58 ? 32 : 48;
        $order = $printJob->order;
        $table = $order->table_number === OrderService::TAKEOUT_TABLE ? 'Take out' : 'Table '.$order->table_number;
        $items = $this->items($printJob);
        $withPrices = in_array($printJob->kind, [PrintKind::Bill, PrintKind::Receipt], true);

        $lines = [
            str_pad(mb_strtoupper($this->title($printJob)), $width, ' ', STR_PAD_BOTH),
            $this->columns($table, (string) $order->tracking_number, $width),
            $this->columns($order->user?->name ?? '', $printJob->created_at?->format('H:i') ?? '', $width),
            str_repeat('-', $width),
        ];

        foreach ($items as $item) {
            $name = "{$item->quantity} x ".($item->product?->name ?? 'Item');
            $lines[] = $withPrices ? $this->columns($name, $this->yen($item->subtotal()), $width) : $name;
        }

        if ($withPrices) {
            $lines[] = str_repeat('-', $width);
            $lines[] = $this->columns('TOTAL', $this->yen($items->sum(fn (OrderItem $item): float => $item->subtotal())), $width);
        }

        return implode("\n", $lines);
    }

    /**
     * The items on the ticket: the round's for a one-round kitchen ticket, otherwise the order's.
     *
     * @return Collection<int, OrderItem>
     */
    private function items(PrintJob $printJob): Collection
    {
        return $printJob->kind === PrintKind::Kitchen && $printJob->round
            ? $printJob->round->items
            : $printJob->order->items;
    }

    private function title(PrintJob $printJob): string
    {
        $isExtraRound = $printJob->round_id !== null
            && $printJob->order->items->contains(fn (OrderItem $item): bool => $item->round_id !== null && $item->round_id < $printJob->round_id);

        return match ($printJob->kind) {
            PrintKind::Kitchen => $isExtraRound ? 'Extra order' : 'Kitchen',
            PrintKind::Cancel => 'Cancel',
            PrintKind::Bill => 'Guest bill',
            PrintKind::Receipt => 'Receipt',
        };
    }

    private function columns(string $left, string $right, int $width): string
    {
        $room = max(1, $width - mb_strlen($right) - 1);

        return str_pad(mb_strimwidth($left, 0, $room), $room).' '.$right;
    }

    private function yen(float $amount): string
    {
        return '¥'.number_format($amount);
    }
}
