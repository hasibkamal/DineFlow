<?php

namespace App\Modules\CMS\Enums;

/**
 * CMS module permissions.
 */
enum CmsPermission: string
{
    case TableView = 'cms.table.view';
    case TableCreate = 'cms.table.create';
    case TableEdit = 'cms.table.edit';
    case TableDelete = 'cms.table.delete';
    case ConfigurationView = 'cms.configuration.view';
    case ConfigurationCreate = 'cms.configuration.create';
    case ConfigurationEdit = 'cms.configuration.edit';
    case ConfigurationDelete = 'cms.configuration.delete';

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
