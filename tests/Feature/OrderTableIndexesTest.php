<?php

use Illuminate\Support\Facades\Schema;

test('the order tables index the columns the desk, dashboard and reports query on', function (string $table, array $columns) {
    expect(Schema::hasIndex($table, $columns))->toBeTrue();
})->with([
    'orders by status and order date' => ['orders', ['order_status', 'order_date']],
    'orders by status and paid time' => ['orders', ['order_status', 'paid_at']],
    'orders by table' => ['orders', ['table_number']],
    'rounds by order' => ['order_rounds', ['order_id']],
    'items by order' => ['order_items', ['order_id']],
    'items by round' => ['order_items', ['round_id']],
    'items by product' => ['order_items', ['product_id']],
]);
