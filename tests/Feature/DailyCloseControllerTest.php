<?php

use App\Models\User;
use App\Modules\Order\Enums\OrderStatus;
use App\Modules\Order\Models\Order;
use App\Modules\Report\Enums\ReportPermission;
use App\Modules\Report\Models\DailyClose;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;

beforeEach(function () {
    $this->withoutVite();

    collect(ReportPermission::values())->each(fn (string $name) => Permission::firstOrCreate(['name' => $name]));
    Carbon::setTestNow('2026-12-22 21:00:00');
});

afterEach(function () {
    Carbon::setTestNow();
});

function closer(): User
{
    return reportUser([ReportPermission::ReportDailyClose->value]);
}

/**
 * @param  array<string, mixed>  $attributes
 */
function paidOrder(array $attributes): Order
{
    return Order::factory()->status(OrderStatus::Completed)->create([
        'order_date' => '2026-12-22 12:00:00',
        'paid_at' => '2026-12-22 12:30:00',
        'cash_amount' => 0,
        'card_amount' => 0,
        'paypay_amount' => 0,
        ...$attributes,
    ]);
}

test('the daily close page shows the day sales, the open orders and the cash denominations', function () {
    paidOrder(['total_amount' => 5000, 'cash_amount' => 3000, 'card_amount' => 2000]);
    paidOrder(['order_type' => 'uber', 'table_number' => null, 'total_amount' => 1200, 'paypay_amount' => 1200]);
    paidOrder(['total_amount' => 900, 'cash_amount' => 900, 'order_date' => '2026-12-21 12:00:00', 'paid_at' => '2026-12-21 12:30:00']);
    Order::factory()->status(OrderStatus::Pending)->create();

    $this->actingAs(closer())
        ->get(route('admin.reports.daily-close.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Report/Admin/daily-close/Index', false)
            ->where('date', '2026-12-22')
            ->where('today', '2026-12-22')
            ->where('sales.orders', 2)
            ->where('sales.total', 6200)
            ->where('sales.cash', 3000)
            ->where('sales.card', 2000)
            ->where('sales.paypay', 1200)
            ->where('sales.uber', 1200)
            ->where('openOrders', 1)
            ->where('close', null)
            ->where('denominations', [10000, 5000, 1000, 500, 100, 50, 10, 5, 1])
            ->where('defaultOpeningCash', 30000));
});

test('an earlier day shows its own sales and no open orders', function () {
    paidOrder(['total_amount' => 900, 'cash_amount' => 900, 'order_date' => '2026-12-21 12:00:00', 'paid_at' => '2026-12-21 12:30:00']);
    Order::factory()->status(OrderStatus::Pending)->create();

    $this->actingAs(closer())
        ->get(route('admin.reports.daily-close.index', ['date' => '2026-12-21']))
        ->assertInertia(fn (Assert $page) => $page
            ->where('date', '2026-12-21')
            ->where('sales.total', 900)
            ->where('openOrders', 0));
});

test('closing the day saves the counted cash against what should be in the drawer', function () {
    paidOrder(['total_amount' => 8000, 'cash_amount' => 6000, 'card_amount' => 2000]);
    $user = closer();

    $this->actingAs($user)
        ->post(route('admin.reports.daily-close.store'), [
            'date' => '2026-12-22',
            'opening_cash' => 30000,
            'counts' => ['10000' => 3, '1000' => 5, '500' => 1],
            'note' => 'Short by 500',
        ])
        ->assertRedirect(route('admin.reports.daily-close.index', ['date' => '2026-12-22']))
        ->assertSessionHas('success', 'Day closed');

    $close = DailyClose::query()->sole();

    expect($close->business_date->toDateString())->toBe('2026-12-22')
        ->and($close->orders_count)->toBe(1)
        ->and($close->sales_total)->toBe(8000)
        ->and($close->cash_total)->toBe(6000)
        ->and($close->card_total)->toBe(2000)
        ->and($close->opening_cash)->toBe(30000)
        ->and($close->expected_cash)->toBe(36000)
        ->and($close->counted_cash)->toBe(35500)
        ->and($close->difference)->toBe(-500)
        ->and($close->cash_counts)->toEqual([10000 => 3, 5000 => 0, 1000 => 5, 500 => 1, 100 => 0, 50 => 0, 10 => 0, 5 => 0, 1 => 0])
        ->and($close->note)->toBe('Short by 500')
        ->and($close->closed_by)->toBe($user->id);

    $this->actingAs($user)
        ->get(route('admin.reports.daily-close.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('close.difference', -500)
            ->where('close.counted_cash', 35500)
            ->where('close.closed_by', $user->name));
});

test('closing a day again replaces the earlier close', function () {
    $user = closer();
    $payload = ['date' => '2026-12-22', 'opening_cash' => 0, 'counts' => ['1000' => 1]];

    $this->actingAs($user)->post(route('admin.reports.daily-close.store'), $payload)->assertRedirect();
    $this->actingAs($user)->post(route('admin.reports.daily-close.store'), [...$payload, 'counts' => ['1000' => 2]])->assertRedirect();

    expect(DailyClose::query()->count())->toBe(1)
        ->and(DailyClose::query()->sole()->counted_cash)->toBe(2000);
});

test('a close needs counted cash, a date that is not in the future and valid counts', function (array $input, string $field) {
    $this->actingAs(closer())
        ->post(route('admin.reports.daily-close.store'), [
            'date' => '2026-12-22',
            'opening_cash' => 30000,
            'counts' => ['1000' => 1],
            ...$input,
        ])
        ->assertSessionHasErrors($field);

    expect(DailyClose::query()->count())->toBe(0);
})->with([
    'nothing counted' => [['counts' => []], 'counts'],
    'future date' => [['date' => '2026-12-23'], 'date'],
    'bad date' => [['date' => '22/12/2026'], 'date'],
    'negative count' => [['counts' => ['1000' => -1]], 'counts.1000'],
    'negative opening cash' => [['opening_cash' => -5], 'opening_cash'],
    'long note' => [['note' => str_repeat('a', 81)], 'note'],
]);

test('closing the day needs an admin with the daily close permission', function () {
    $payload = ['date' => '2026-12-22', 'opening_cash' => 0, 'counts' => ['1000' => 1]];

    $this->actingAs(reportUser())->get(route('admin.reports.daily-close.index'))->assertForbidden();
    $this->actingAs(reportUser())->post(route('admin.reports.daily-close.store'), $payload)->assertForbidden();
    $this->actingAs(reportUser([ReportPermission::ReportDailyClose->value], admin: false))
        ->get(route('admin.reports.daily-close.index'))
        ->assertForbidden();

    expect(DailyClose::query()->count())->toBe(0);
});
