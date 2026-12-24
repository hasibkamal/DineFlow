<?php

use App\Modules\Auth\Providers\AuthServiceProvider;
use App\Modules\Auth\Providers\FortifyServiceProvider;
use App\Modules\CMS\Providers\CMSServiceProvider;
use App\Modules\Dashboard\Providers\DashboardServiceProvider;
use App\Modules\Notification\Providers\NotificationServiceProvider;
use App\Modules\Order\Providers\OrderServiceProvider;
use App\Modules\Print\Providers\PrintServiceProvider;
use App\Modules\Product\Providers\ProductServiceProvider;
use App\Modules\Report\Providers\ReportServiceProvider;
use App\Modules\User\Providers\UserServiceProvider;
use App\Providers\AppServiceProvider;
use App\Providers\EventServiceProvider;

return [
    AppServiceProvider::class,
    AuthServiceProvider::class,
    EventServiceProvider::class,
    FortifyServiceProvider::class,
    CMSServiceProvider::class,
    ProductServiceProvider::class,
    OrderServiceProvider::class,
    PrintServiceProvider::class,
    DashboardServiceProvider::class,
    ReportServiceProvider::class,
    UserServiceProvider::class,
    NotificationServiceProvider::class,
];
