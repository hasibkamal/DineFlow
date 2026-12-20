<?php

return [

    /*
    |--------------------------------------------------------------------------
    | SSLCommerz (SSL Wireless) Payment Gateway
    |--------------------------------------------------------------------------
    |
    | Store credentials are only ever read server-side by SSLCommerzService and
    | must never be sent to the browser. SSLCOMMERZ_SANDBOX switches between the
    | sandbox and live API hosts.
    |
    */

    'store_id' => env('SSLCOMMERZ_STORE_ID', 'solid6afef54536d4b'),

    'store_password' => env('SSLCOMMERZ_STORE_PASSWORD', '5efEmNxyt9kH'),

    'sandbox' => (bool) env('SSLCOMMERZ_SANDBOX', true),

    'base_url' => [
        'sandbox' => 'https://sandbox.sslcommerz.com',
        'live' => 'https://securepay.sslcommerz.com',
    ],

    'endpoints' => [
        'session' => '/gwprocess/v4/api.php',
        'validation' => '/validator/api/validationserverAPI.php',
    ],

    'currency' => env('SSLCOMMERZ_CURRENCY', 'BDT'),

    'connect_timeout' => (int) env('SSLCOMMERZ_CONNECT_TIMEOUT', 10),

    'timeout' => (int) env('SSLCOMMERZ_TIMEOUT', 30),

];
