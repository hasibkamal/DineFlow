<?php

namespace App\Modules\Order\DTOs;

/**
 * The fields staff may change on an existing order: its status, payment and table.
 */
readonly class OrderDTO
{
    public function __construct(
        public string $order_status,
        public string $payment_status,
        public ?string $table_number = null,
        public ?string $payment_method = null,
        public ?float $paid_amount = null,
        public ?float $card_amount = null,
        public ?float $cash_amount = null,
        public ?float $paypay_amount = null,
    ) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public static function fromArray(array $data): self
    {
        return new self(
            order_status: $data['order_status'],
            payment_status: $data['payment_status'],
            table_number: $data['table_number'] ?? null,
            payment_method: $data['payment_method'] ?? null,
            paid_amount: self::amount($data['paid_amount'] ?? null),
            card_amount: self::amount($data['card_amount'] ?? null),
            cash_amount: self::amount($data['cash_amount'] ?? null),
            paypay_amount: self::amount($data['paypay_amount'] ?? null),
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'order_status' => $this->order_status,
            'payment_status' => $this->payment_status,
            'table_number' => $this->table_number,
            'payment_method' => $this->payment_method,
            'paid_amount' => $this->paid_amount,
            'card_amount' => $this->card_amount,
            'cash_amount' => $this->cash_amount,
            'paypay_amount' => $this->paypay_amount,
        ];
    }

    private static function amount(mixed $value): ?float
    {
        return $value === null ? null : (float) $value;
    }
}
