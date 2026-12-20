<?php

namespace App\Modules\CMS\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Modules\CMS\DTOs\ConfigurationDTO;
use App\Modules\CMS\Http\Requests\Admin\UpdateConfigurationRequest;
use App\Modules\CMS\Http\Resources\Admin\ConfigurationResource;
use App\Modules\CMS\Services\ConfigurationService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ConfigurationController extends Controller
{
    public function __construct(
        private readonly ConfigurationService $service,
    ) {}

    public function edit(): Response
    {
        $configuration = $this->service->getOrCreate();

        $this->authorize('view', $configuration);

        return Inertia::render('CMS/Admin/configurations/Edit', [
            'configuration' => (new ConfigurationResource($configuration))->resolve(),
        ]);
    }

    public function update(UpdateConfigurationRequest $request): RedirectResponse
    {
        $configuration = $this->service->getOrCreate();

        $this->authorize('update', $configuration);

        $this->service->update(
            configuration: $configuration,
            dto: ConfigurationDTO::fromArray($request->validated()),
            logo: $request->hasFile('logo') ? $request->file('logo') : null,
            favicon: $request->hasFile('favicon') ? $request->file('favicon') : null,
        );

        return redirect()
            ->route('admin.cms.configuration.edit')
            ->with('success', 'Configuration updated successfully.');
    }
}
