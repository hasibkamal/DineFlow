<?php

namespace App\Modules\CMS\Http\Requests\Admin;

use Illuminate\Validation\Rules\Unique;

class UpdateTableRequest extends StoreTableRequest
{
    /**
     * Ignore the table being updated when checking its number is unique.
     */
    protected function uniqueNumberRule(): Unique
    {
        return parent::uniqueNumberRule()->ignore($this->route('table'));
    }
}
