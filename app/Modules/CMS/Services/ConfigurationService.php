<?php

namespace App\Modules\CMS\Services;

use App\Modules\CMS\DTOs\ConfigurationDTO;
use App\Modules\CMS\Models\Configuration;
use App\Modules\CMS\Repositories\ConfigurationRepository;
use Illuminate\Http\UploadedFile;

class ConfigurationService
{
    public function __construct(
        private readonly ConfigurationRepository $repository,
    ) {}

    public function getOrCreate(): Configuration
    {
        return $this->repository->getOrCreate();
    }

    public function update(
        Configuration $configuration,
        ConfigurationDTO $dto,
        ?UploadedFile $logo = null,
        ?UploadedFile $favicon = null,
    ): Configuration {
        $data = $dto->toArray();

        if ($logo) {
            $data['logo'] = replaceFile($logo, $configuration->getRawOriginal('logo'), 'configurations', 'site logo');
        } else {
            unset($data['logo']);
        }

        if ($favicon) {
            $data['favicon'] = replaceFile($favicon, $configuration->getRawOriginal('favicon'), 'configurations', 'site favicon');
        } else {
            unset($data['favicon']);
        }

        $this->repository->update($configuration, $data);

        return $configuration->refresh();
    }
}
