<?php

namespace App\Modules\Auth\Models;

use Spatie\Permission\Models\Permission as SpatiePermission;

/**
 * Application Permission model.
 *
 * Extends Spatie's base Permission model. Reserved for application-specific
 * permission behavior as the Auth module grows.
 */
class Permission extends SpatiePermission {}
